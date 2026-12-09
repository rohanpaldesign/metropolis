# Security

Metropolis is a static design system: HTML, CSS, a little vanilla JavaScript, and generated token files. There is no server, no backend, and no data collection.

## Reporting a vulnerability

If you find a security issue (for example a cross-site-scripting vector in the JavaScript, or a supply-chain concern in the token build), please report it privately rather than opening a public issue:

- Open a [private security advisory](https://github.com/rohanpaldesign/metropolis/security/advisories/new) on the repository, or
- Contact the maintainer through their [GitHub profile](https://github.com/rohanpaldesign).

Please include steps to reproduce and the affected file(s). You'll get an acknowledgement, and a fix will be released with a note in the [changelog](CHANGELOG.md).

## Scope

In scope: the shipped CSS and JS, the token build/test scripts, and anything served from this repository. Out of scope: the third-party sites linked from the documentation, and Microsoft's Metro itself (Metropolis is an independent, unofficial homage).
