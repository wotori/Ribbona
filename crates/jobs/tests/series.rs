mod common;
use ribbona_jobs::process;
use ribbona_providers::mock::MockProvider;
use ribbona_storage::board::{DisplayOptions, Index};

#[test]
fn series_is_a_live_projection_not_a_second_selection() {
    let (_tmp, mut p, a) = common::setup();
    let mut provider = MockProvider::default();
    let mut index = Index::default();
    let opts = DisplayOptions {
        run: Some(a.clone()),
        ..Default::default()
    };
    let parent = p.run(&a).unwrap().snapshot.draft.refs[0].item.clone();
    let scene = p.canvas_for("main", Some(&parent)).unwrap();
    assert!(!scene.photos[0].has_children);
    p.focus(scene.revision, "main", Some(&parent)).unwrap();
    let empty = p.display(&mut index, Some("main"), &opts).unwrap();
    assert_eq!(empty.focus, None);
    assert!(empty.cards.is_empty());

    process(&mut p, &mut provider, &a, 3).unwrap();
    let partial = p.display(&mut index, Some("main"), &opts).unwrap();
    assert_eq!(partial.cards.len(), 1);
    let pick = partial.focus.unwrap();
    let scene = p.canvas_for("main", Some(&pick)).unwrap();
    assert_eq!(scene.focus.as_ref(), Some(&pick));
    let series = scene.photos[0].series.as_ref().unwrap();
    assert_eq!(series.id, a);
    assert_eq!(series.label, "A");
    assert!(!scene.photos[0].has_children);
    assert!(
        p.canvas_for("main", Some("missing"))
            .unwrap()
            .focus
            .is_none()
    );
    let saved = p.canvas("main").unwrap();
    assert_eq!(saved.focus.as_ref(), Some(&parent));
    assert!(saved.photos[0].has_children);
    assert!(saved.photos[0].series.is_none());

    let b = common::reserve(&mut p, &[&pick]);
    process(&mut p, &mut provider, &b, 1).unwrap();
    process(&mut p, &mut provider, &a, 1).unwrap();
    let photos = p.canvas_shelf("main", "all", 0).unwrap();
    let picked = photos.iter().find(|f| f.item == pick).unwrap();
    assert!(picked.has_children);
    assert_eq!(picked.series.as_ref().unwrap().id, a);
    let full = p.display(&mut index, Some("main"), &opts).unwrap();
    assert_eq!(full.board.unwrap().series.as_deref(), Some("A"));
    assert_eq!(
        full.cards
            .iter()
            .map(|c| c.title.as_str())
            .collect::<Vec<_>>(),
        ["A1", "A3"]
    );
    let filtered = DisplayOptions {
        tag: "absent".into(),
        presentation: true,
        ..opts.clone()
    };
    assert!(
        p.display(&mut index, Some("main"), &filtered)
            .unwrap()
            .focus
            .is_none()
    );
    let second = DisplayOptions {
        run: Some(b),
        ..Default::default()
    };
    assert_eq!(
        p.display(&mut index, Some("main"), &second).unwrap().cards[0].title,
        "B1"
    );
    let all = p.board(&mut index, Some("main")).unwrap();
    assert_eq!(all.cards.len(), 5);
    assert_eq!(all.focus.as_ref(), Some(&parent));
    assert_eq!(all.revision, full.revision);
    assert_eq!(p.verify_originals().unwrap(), 4);
}
