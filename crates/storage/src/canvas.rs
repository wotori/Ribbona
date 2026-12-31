//! A canvas is a selection-scoped layout. The list is ordered back to front.
//! Its only image references are existing item IDs. It never writes placements.
use crate::{
    creative::{decode, encode, invalid},
    project::{Error, Project, advance, metadata},
    session::check_revision,
};
use rusqlite::{Connection, OptionalExtension, Row, params};
use serde::{Deserialize, Serialize};
use std::collections::{HashMap, HashSet};
use uuid::Uuid;

const MAX_NODES: usize = 512;
const LIMIT: i32 = 100_000_000;
#[derive(Clone, Debug, Serialize, Deserialize, PartialEq, Eq)]
#[serde(tag = "kind", rename_all = "snake_case", deny_unknown_fields)]
pub enum Content {
    Photo { item: String },
    Note { key: String, text: String },
}
#[derive(Clone, Debug, Serialize, Deserialize, PartialEq, Eq)]
#[serde(deny_unknown_fields)]
pub struct Node {
    pub content: Content,
    pub x: i32,
    pub y: i32,
    pub width: u32,
    pub turns: u8,
    pub group: Option<String>,
}
#[derive(Debug, Serialize)]
pub struct Series {
    pub id: String,
    pub label: String,
}
#[derive(Debug, Serialize)]
pub struct Photo {
    pub series: Option<Series>,
    pub has_children: bool,
    pub item: String,
    pub title: String,
    pub ribbon: String,
    pub width: Option<u32>,
    pub height: Option<u32>,
}
#[derive(Debug, Serialize)]
pub struct Canvas {
    pub revision: u64,
    pub nodes: Vec<Node>,
    pub photos: Vec<Photo>,
    pub focus: Option<String>,
}
fn photo(row: &Row<'_>) -> rusqlite::Result<Photo> {
    Ok(Photo {
        item: row.get(0)?,
        title: row.get(1)?,
        ribbon: row.get(2)?,
        width: row.get(3)?,
        height: row.get(4)?,
        series: match row.get(5)? {
            Some(id) => Some(Series {
                id,
                label: crate::runs::label(row.get::<_, i64>(6)? as u64),
            }),
            None => None,
        },
        has_children: row.get(7)?,
    })
}
// Do not decode snapshots or load reference files to paint a canvas.
// Older read-only projects predate runs. Validation only needs item membership.
fn projection(lineage: bool) -> String {
    let (columns, joins) = if lineage {
        (
            "r.id,r.seq,EXISTS(SELECT 1 FROM run_refs ref JOIN slots child ON child.run=ref.run
            WHERE ref.item=i.id AND child.item IS NOT NULL)",
            "LEFT JOIN slots slot ON slot.item=i.id LEFT JOIN runs r ON r.id=slot.run",
        )
    } else {
        ("NULL,NULL,0", "")
    };
    format!(
        "SELECT i.id,substr(d.title,1,160),p.ribbon_id,s.width,s.height,{columns}
        FROM placements p JOIN items i ON i.id=p.item_id JOIN item_details d ON d.item_id=i.id
        LEFT JOIN imported_sources s ON s.source_id=i.source_id {joins}"
    )
}
fn photos(
    db: &Connection,
    selection: &str,
    nodes: &[Node],
    focus: Option<&str>,
    lineage: bool,
) -> Result<Vec<Photo>, Error> {
    if nodes.len() > MAX_NODES {
        return Err(invalid());
    }
    let mut query = db.prepare(&format!(
        "{} WHERE p.selection_id=?1 AND p.item_id=?2 AND i.start_ms IS NULL",
        projection(lineage)
    ))?;
    let mut images = HashSet::new();
    let mut notes = HashSet::new();
    let mut groups = HashMap::<Uuid, usize>::new();
    let mut result = Vec::new();
    for node in nodes {
        if !(-LIMIT..=LIMIT).contains(&node.x)
            || !(-LIMIT..=LIMIT).contains(&node.y)
            || !(32..=8192).contains(&node.width)
            || node.turns > 3
        {
            return Err(invalid());
        }
        if let Some(id) = &node.group {
            let uid = Uuid::parse_str(id).map_err(|_| invalid())?;
            if uid.to_string() != *id {
                return Err(invalid());
            }
            *groups.entry(uid).or_default() += 1;
        }
        match &node.content {
            Content::Note { key, text } => {
                let id = Uuid::parse_str(key).map_err(|_| invalid())?;
                if id.to_string() != *key
                    || !notes.insert(id)
                    || text.trim().is_empty()
                    || text.chars().count() > 400
                    || node.turns != 0
                {
                    return Err(invalid());
                }
            }
            Content::Photo { item } => {
                if !images.insert(item.as_str()) {
                    return Err(invalid());
                }
                let info = query
                    .query_row(params![selection, item], photo)
                    .optional()?
                    .ok_or(Error::Missing)?;
                result.push(info);
            }
        }
    }
    if groups.values().any(|count| *count < 2) {
        return Err(invalid());
    }
    if let Some(id) = focus
        && !images.contains(id)
        && let Some(info) = query.query_row(params![selection, id], photo).optional()?
    {
        result.push(info)
    }
    Ok(result)
}
fn selected(db: &Connection, selection: &str) -> Result<Option<String>, Error> {
    db.query_row(
        "SELECT focus_id FROM selections WHERE id=?",
        [selection],
        |row| row.get(0),
    )
    .optional()?
    .ok_or(Error::Missing)
}
fn layout(db: &Connection, selection: &str) -> Result<Vec<Node>, Error> {
    let raw: Option<Vec<u8>> = db
        .query_row(
            "SELECT layout FROM canvases WHERE selection_id=?",
            [selection],
            |r| r.get(0),
        )
        .optional()?;
    Ok(raw.map(decode).transpose()?.unwrap_or_default())
}
impl Project {
    pub fn canvas(&self, selection: &str) -> Result<Canvas, Error> {
        self.canvas_for(selection, None)
    }
    /// A filtered ribbon may display a different item from the saved focus.
    /// Resolve it inside the same read transaction, without changing either.
    pub fn canvas_for(&self, selection: &str, item: Option<&str>) -> Result<Canvas, Error> {
        let tx = self.db.unchecked_transaction()?;
        let meta = metadata(&tx)?;
        let saved = selected(&tx, selection)?;
        let focus = item.map(str::to_owned).or(saved);
        let nodes = if meta.schema >= 11 {
            layout(&tx, selection)?
        } else {
            vec![]
        };
        let photos = photos(&tx, selection, &nodes, focus.as_deref(), meta.schema >= 8)?;
        let focus = focus.filter(|id| photos.iter().any(|p| p.item == *id));
        Ok(Canvas {
            revision: meta.revision,
            nodes,
            photos,
            focus,
        })
    }
    /// One extra row reports whether the shelf has another page.
    pub fn canvas_shelf(
        &self,
        selection: &str,
        ribbon: &str,
        offset: u32,
    ) -> Result<Vec<Photo>, Error> {
        if !matches!(ribbon, "all" | "material" | "candidates" | "final") {
            return Err(invalid());
        }
        let mut query = self.db.prepare(&format!(
            "{}
            JOIN sequence_items q ON q.sequence_id=p.sequence_id AND q.item_id=p.item_id
            WHERE p.selection_id=?1 AND i.start_ms IS NULL AND (?2='all' OR p.ribbon_id=?2)
            ORDER BY q.ordinal LIMIT 25 OFFSET ?3",
            projection(metadata(&self.db)?.schema >= 8)
        ))?;
        Ok(query
            .query_map(params![selection, ribbon, offset], photo)?
            .collect::<Result<_, _>>()?)
    }
    pub fn save_canvas(
        &mut self,
        selection: &str,
        expected: u64,
        nodes: &[Node],
    ) -> Result<u64, Error> {
        let tx = self.write_tx()?;
        selected(&tx, selection)?;
        check_revision(&tx, expected)?;
        photos(&tx, selection, nodes, None, false)?;
        if layout(&tx, selection)? == nodes {
            return Ok(expected);
        }
        let data = encode(&nodes)?;
        if data.len() > 2 * 1024 * 1024 {
            return Err(invalid());
        }
        tx.execute("INSERT INTO canvases VALUES(?1,?2) ON CONFLICT(selection_id) DO UPDATE SET layout=excluded.layout",params![selection,data])?;
        let next = advance(&tx)?;
        tx.commit()?;
        Ok(next)
    }
}
/// Validate the copied records before publishing a restored or portable project.
pub(crate) fn validate_copy(db: &Connection) -> Result<(), Error> {
    let mut q = db.prepare("SELECT selection_id,layout FROM canvases")?;
    let mut rows = q.query([])?;
    while let Some(row) = rows.next()? {
        let nodes: Vec<Node> = decode(row.get(1)?)?;
        photos(db, &row.get::<_, String>(0)?, &nodes, None, false)?;
    }
    Ok(())
}
