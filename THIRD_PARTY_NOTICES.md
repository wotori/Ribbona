# Ribbona · origins and third-party notices

Original Ribbona work is provided under the [Apache License 2.0](LICENSE).
The terms of third-party material remain in effect. Keep these notices, the
license and the [dependency texts](THIRD_PARTY_LICENSES.txt) with distributions.

## ImageGrid

Alex A. Naanou's [ImageGrid](https://github.com/flynx/ImageGrid) inspired
the ribbon workflow. Ribbona started as a separate Rust workspace in the
[ImageGrid fork](https://github.com/wotori/ImageGrid/pull/2). Its optional
compatibility tests reference a pinned version of the Classic Viewer.
Ribbona reads Classic project data. Classic Viewer, the archive scripts and
the original project's fonts are not shipped in the application.

We retain the [Viewer license](https://github.com/wotori/ImageGrid/blob/1116387fa0c3623a8c8541f5a830c40f88ec31ab/Viewer/LICENSE)
below for the reference material and any covered portions. No endorsement
by ImageGrid contributors is implied.

```
Copyright (c) 2009-2025, Alex A. Naanou
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the name of the copyright holder nor the names of its
  contributors may be used to endorse or promote products derived from
  this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

## Naples, 1944

The offline photography example and its screenshots use 13 photographs by
Wayne Miller, U.S. Navy, August 1944. The U.S. National Archives holds the
originals. The linked Wikimedia Commons records identify them as U.S. Navy
works in the public domain in the United States.

The desktop includes reduced JPEG previews (up to 640 pixels per side).
The numbering, short captions and selections are illustrative. The landing
page crops previews to fit the strip. Each ribbon displays the entire frame.

| Frame | Preview file | Source record |
| --- | --- | --- |
| 01 | `30.jpg` | [Doorway](https://commons.wikimedia.org/wiki/File:%22Children_of_Naples%22._Children_play_while_mother_works._August_1944.jpg) |
| 02 | `31.jpg` | [Crossing the street](https://commons.wikimedia.org/wiki/File:80-G-474128_(TR-11306)_(23631536295).jpg) |
| 03 | `44.jpg` | [Cart](https://commons.wikimedia.org/wiki/File:%E2%80%9CChildren_In_Naples,_Italy%E2%80%9D._Boys_on_cart._August_1944._U.S._Navy_Photograph.jpg) |
| 04 | `43.jpg` | [Newspapers](https://commons.wikimedia.org/wiki/File:%E2%80%9CChildren_In_Naples,_Italy%E2%80%9D._Boys_and_newspapers._Photographed_by_Lieutenant_Wayne_Miller,_July_1944._U.S._Navy_Photograph,_now_in_the_collections_of_the_National_Archives.jpg) |
| 05 | `52.jpg` | [At work](https://commons.wikimedia.org/wiki/File:%E2%80%9CChildren_In_Naples,_Italy%E2%80%9D._Little_boys_at_work._Photographed_by_Lieutenant_Wayne_Miller,_July_1944._U.S._Navy_Photograph,_now_in_the_collections_of_the_National_Archives.jpg) |
| 06 | `34.jpg` | [Five boys](https://commons.wikimedia.org/wiki/File:Children_in_Naples,_Italy._A_group_of_little_Italian_boys_pose._August_1944.jpg) |
| 07 | `51.jpg` | [Laundry](https://commons.wikimedia.org/wiki/File:%E2%80%9CChildren_In_Naples,_Italy%E2%80%9D._Little_boy._Photographed_by_Lieutenant_Wayne_Miller,_July_1944._U.S._Navy_Photograph,_now_in_the_collections_of_the_National_Archives.jpg) |
| 08 | `33.jpg` | [Fruit](https://commons.wikimedia.org/wiki/File:Boy_enjoying_fruit._Naples,_August_1944.jpg) |
| 09 | `37.jpg` | [Brother and sister](https://commons.wikimedia.org/wiki/File:Little_girl_holds_her_apparently_blind_baby_brother._Naples,_August_1944._U.S._Navy_Photograph,_now_in_the_collections_of_the_National_Archives.jpg) |
| 10 | `53.jpg` | [Headscarf](https://commons.wikimedia.org/wiki/File:%E2%80%9CChildren_In_Naples,_Italy%E2%80%9D._Little_girl_along_the_street._Photographed_by_Lieutenant_Wayne_Miller,_July_1944._U.S._Navy_Photograph,_now_in_the_collections_of_the_National_Archives.jpg) |
| 11 | `45.jpg` | [Street game](https://commons.wikimedia.org/wiki/File:%E2%80%9CChildren_In_Naples,_Italy%E2%80%9D._Children_playing_in_the_streets._Photographed_by_Lieutenant_Wayne_Miller,_July_1944._U.S._Navy_Photograph,_now_in_the_collections_of_the_National_Archives.jpg) |
| 12 | `47.jpg` | [Waterfront](https://commons.wikimedia.org/wiki/File:%E2%80%9CChildren_In_Naples,_Italy%E2%80%9D._Children_playing._Photographed_by_Lieutenant_Wayne_Miller,_July_1944._U.S._Navy_Photograph,_now_in_the_collections_of_the_National_Archives.jpg) |
| 13 | `32.jpg` | [Mother at work](https://commons.wikimedia.org/wiki/File:80-G-474141_(TR-13028)_(23631491335).jpg) |

## Dependencies and sources

The first alpha inventory covers Rust registry packages locked by both Cargo
workspaces and npm dependencies used by the desktop at runtime. It includes
target-specific packages and build tools that may be absent from a given
binary. The inventory includes package terms, license texts and source links
for the exact versions used. For MPL-2.0 components, the corresponding
unmodified source is available from the listed crates.io downloads.

Most notices come from the published crates and npm packages. Where a package
omitted its license file, the project license was checked at its upstream
revision, including objc2, dlopen2, webview2-rs and the NDK packages. See
also the [objc2 SDK notice](https://github.com/madsmtm/objc2/blob/d7d2fa23c/LICENSE.md).
Operating system libraries and WebViews are supplied by the platform and
remain subject to its terms.

SQLite comes from the bundled SQLite sources in libsqlite3-sys. The SQLite
authors have [dedicated it to the public domain](https://sqlite.org/copyright.html).
The names of external services identify compatibility targets only.
No service credentials, commercial image library or third-party music ship
with this project.

When dependency lockfiles change, review the new packages, license choices,
sources and additional notices before updating THIRD_PARTY_LICENSES.txt.
