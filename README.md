<h1 align="center"/>Marzneshin</h1>

<p align="center">
    A Scalable and Comprehensive Proxy Engine management panel.
</p>

<br/>
<p align="center">
    <a href="https://github.com/marzneshin/marzneshin/actions/workflows/dashboard-ci.yml">
        <img src="https://github.com/marzneshin/marzneshin/actions/workflows/dashboard-ci.yml/badge.svg" />
    </a>
    <a href="https://github.com/marzneshin/marzneshin/actions/workflows/package.yml" target="_blank">
        <img src="https://github.com/marzneshin/marzneshin/actions/workflows/package.yml/badge.svg" />
    </a>
    <a href="https://hub.docker.com/r/dawsh/marzneshin" target="_blank">
        <img src="https://img.shields.io/docker/pulls/dawsh/marzneshin?style=flat-square&logo=docker" />
    </a>
    <br>
    <a href="#">
        <img src="https://img.shields.io/github/license/marzneshin/marzneshin?style=flat-square" />
    </a>
    <a href="https://t.me/marzneshins" target="_blank">
        <img src="https://img.shields.io/badge/telegram-group-blue?style=flat-square&logo=telegram" />
    </a>
    <a href="#">
        <img src="https://img.shields.io/badge/twitter-commiunity-blue?style=flat-square&logo=twitter" />
    </a>
    <a href="#">
        <img src="https://img.shields.io/github/stars/marzneshin/marzneshin?style=social" />
    </a>
</p>

<p align="center">
  <a href="https://github.com/marzneshin/marzneshin" target="_blank" rel="noopener noreferrer" >
    <img src="https://github.com/marzneshin/marzneshin/raw/master/docs/assets/Desktop-full.png" alt="screenshots" width="600" height="auto">
  </a>
</p>

## Table of Contents

- [Overview](#overview)
  - [Docs](#docs)
  - [Features](#features)
  - [Supported Languages](#supported-languages)
- [Fork additions](#fork-additions)
- [Marznode](#marznode)
- [Donation](#donation)
- [License](#license)
- [Contributors](#contributors)

# Overview

Marzneshin is a censorship circumvention tool utilizing other censorship circumvention tools.

Marzneshin controls the [Marznodes](https://github.com/marzneshin/marznode)
connected to it; monitoring/disabling/enabling users on marznode instances while
marznode manages and interacts with vpn backends (such as xray).

### Docs

Marzneshin documentation may be found [here](https://docs.marzneshin.org).

### Features

- **Web UI** Dashboard
- **Multi Nodes** support for traffic distribution, scalability, and fault tolerance
- Supports protocols **Vmess**, **VLESS**, **Trojan** and **Shadowsocks** as provided by xray
- **Multi-protocol** for a single user
- Manage users' access to inbounds separately using **services**
- **Multi-user** on a single inbound
- Limit users' data and set exire dates
- Reset traffic periodically (daily, weekly,...)
- **Subscription link** compatible with **V2ray** (e.g. V2RayNG, OneClick, Nekoray, etc.), **Clash** and **ClashMeta**
- Automated **Share link** and **QRcode** generator
- System, nodes, traffic statistics, users monitoring
- Integrated **Command Line Interface (CLI)**
- [**Multi-admin** support](https://github.com/marzneshin/marzneshin/issues/73) (WIP)
- Marzneshin is decoupled from VPN backends
- Resilient and fault tolerant node management

**Deployment and Developer Kit:**

- REST-full API
- Kubernetes and multiple deployment strategy and options (WIP)

### Supported Languages

- Russian (WIP)
- English
- Kurdish (Soranî, Kurmancî)
- Persian
- Arabic
- Simplified Chinese

# Fork additions

This fork adds a few dashboard features and adopts some upstream fixes on top of Marzneshin.

- **Client Links tab** in the user settings dialog: shows the ready-to-share per-user
  config links (`vless://` primary, `hysteria2://` fallback), a QR of the primary link, and
  **Download HTML / Download PDF** buttons that generate a localized per-user setup guide.
  Links are read directly from `GET {subscription_url}/links`, so this works even when the
  panel is localhost-only and no public subscription endpoint is exposed.
- **Live subscription status gating**: the subscription settings widget shows an
  **Active/Inactive** badge derived from a live reachability probe of the subscription URL.
  While the URL is local-only, the subscription rules form is locked (it has no effect until
  `/sub` is publicly exposed) and the Client Links tab is always available. A **"Show Client
  Links tab anyway"** toggle (stored in `localStorage`) lets you keep or hide the tab once
  subscription is active.
- **Hysteria2 certificate pin**: `HYSTERIA2_PIN_SHA256` in the panel's `.env` adds `pinSHA256` to
  every `hysteria2://` share link. The one pin applies to all Hysteria2 hosts.
- **Adopted upstream fixes**: marznode gRPC stream-deadlock / stale-SSL handling
  ([#932](https://github.com/marzneshin/marzneshin/pull/932)) and total usage statistics
  ([#908](https://github.com/marzneshin/marzneshin/pull/908),
  [#909](https://github.com/marzneshin/marzneshin/pull/909)).

# marznode

[marznode](https://github.com/marzneshin/marznode) is the backend needed to run proxy servers.

# Donation

If you found Marzneshin useful and would like to support its development, you can make a donation in one of the
following crypto networks:

- Bitcoin network: 13ZDhE5KHGsfjM4A22eLTUgW98WpXhQTuF
- TRON network (TRC20): TYxFCiRqJ3SiV6rAQAmJUd3DgVmJvEAfz4
- TON network: EQB_VYiU73U1_wk-01I_MLg9-hx953VOf9Y36t2Z04WyUapD

Part of the donations would be tipped to contributors, the rest to collaborators.

May developers be rich.

# License

Published under [AGPL-3.0](./LICENSE).

# Contributors

We ❤️‍🔥 contributors! If you'd like to contribute, please check out our [Contributing Guidelines](https://docs.marzneshin.org/docs/contribution-guideline) and
feel free to submit a pull request or open an issue. We also welcome you to join
our [Telegram](https://t.me/marzneshins) group for either support or contributing guidance.

Check [open issues](https://github.com/marzneshin/marzneshin/issues) to help the progress of this project.

<p align="center">
Thanks to all contributors who have helped Marzneshin:
</p>
<p align="center">
<a href="https://github.com/marzneshin/marzneshin/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=marzneshin/marzneshin" />
</a>
</p>
<p align="center">
  Made with <a rel="noopener noreferrer" target="_blank" href="https://contrib.rocks">contrib.rocks</a>
</p>
