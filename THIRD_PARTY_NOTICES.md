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
