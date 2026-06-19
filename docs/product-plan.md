# StoreCheck Product Plan

## Goal

Build an open-source launch-readiness scorer for apps made by indie developers, AI/vibe-coding builders, agencies, and small teams before they submit to App Store or Google Play.

## Positioning

StoreCheck is not a clone of Apple or Google review. It is a pre-review audit tool that turns public policy expectations into a practical readiness loop.

## User Problem

Many builders can create an app but do not know whether it is actually shippable. Store rejection usually comes from missing privacy URLs, account deletion, permissions, payment policy, UGC moderation, weak metadata, or incomplete support/commercialization setup.

## Product Promise

Given an app profile or project folder, StoreCheck returns:

- 0–100 readiness score
- blocker/warning/pass counts
- platform-aware findings
- exact next actions
- machine-readable JSON for CI
- human-readable Markdown/HTML reports

## 100점 Definition

A 100-point app has:

- no known blocker
- complete privacy/account/commercial policy surface
- permission usage explained in app and store metadata
- enough screenshots/support/content rating metadata
- build identifiers and store assets ready
- customer support, terms, crash reporting, and analytics disclosure prepared

## Non-goals

- claim to guarantee app approval
- reverse-engineer private review systems
- provide legal advice
- upload to stores directly in v1

## Release Gates

### v0.1 Core

- CLI audit from JSON profile
- default rule catalog
- 100-point scoring
- Markdown/JSON report
- tests and CI

### v0.2 Scanner

- Expo `app.json`
- React Native `package.json`
- Android `AndroidManifest.xml`
- iOS `Info.plist`

### v0.3 Report UX

- standalone HTML report
- before/after diff report
- GitHub Action wrapper

### v1.0 Commercial-grade OSS

- documented rule authoring
- policy versioning
- stable CLI contract
- example apps
- CI integration templates
