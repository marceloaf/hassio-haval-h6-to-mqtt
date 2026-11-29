# Third-party notices

The BR authentication payloads, header contract, request-signing protocol and
full-chain TLS handling in `gwmApi.js` and `gwmSigning.js` are adapted from
[moryoav/ha-gwm-ev](https://github.com/moryoav/ha-gwm-ev), commit
`f7713729de428ce15f35416222d1824e77033de3` (`test/brazil-region`).
Source modules: `br_identity.py`, `br_endpoints.py`, `br_request.py`,
`br_auth_client.py`, `br_material.py`, and `signing.py`.

Additional upstream references for version 1.0.9.4:
- My GWM Brasil 1.4.3 signing profile: https://github.com/moryoav/ha-gwm-ev/pull/77
- Dart User-Agent, session preservation, cooldown and CloudWAF diagnostics:
  https://github.com/havaleiros/hassio-haval-h6-to-mqtt/pull/40
- First-service mileage warning and exact service milestones:
  https://github.com/havaleiros/hassio-haval-h6-to-mqtt/pull/32

- Two-decimal tyre pressure rounding and acceptable-range wording:
  https://github.com/dsalbuquerque/hassio-haval-h6-to-mqtt/commit/19e12637e0507978a9a7e86938f22c2bfbf6dd05
  Applied to alerts and the four sensor conversion formulas in this fork.

MIT License

Copyright (c) 2026 Yoav Mor

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


