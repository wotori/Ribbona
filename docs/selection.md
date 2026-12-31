# Selecting creative material

## One source, different decisions

A director needs a twelve-second teaser. She listens to three music cues,
compares two takes of the same gesture and keeps a still for the cover. A
shot that works in the trailer might be too quick for the full film. Each
selection records a decision in its own context. The source stays available.

The image and transcript workflows already support independent selections.
The example below describes how to extend them to playable media.

| Material | Unit of choice | What the editor needs to compare |
| --- | --- | --- |
| Photo or generated variant | Image | Framing, light, palette and origin |
| Transcript | Excerpt with time bounds | Wording and the surrounding exchange |
| Music or sound | Whole recording or marked interval | The same passage on repeat, with a fast A/B switch |
| Video | Take or marked interval | Motion, timing, neighboring frames and sound |

## Proposed first audio and video experiment

Start with local files provided by the editor. Keep the existing source and
item IDs. A time range belongs to a source. The same range may be used in
several selections. Each selection owns its ranking and presentation order.

1. Mark a passage in a long recording and play it in a loop.
2. Compare two passages without losing their start and end points.
3. Promote one passage to Final for the teaser. Check that the full film
   selection still has its original order, focus and ranking.
4. Return to the source with the marked interval visible. Reopen the project
   and check that all decisions and time bounds survived.
5. Produce a list of selected sources and time bounds. Verify that every
   original is byte-for-byte unchanged.

The first experiment covers comparison and selection. Timeline editing,
media rendering, cloud services and automatic ranking stay outside its scope.
See [X02 in the roadmap](../TODO.md) for scheduling.
