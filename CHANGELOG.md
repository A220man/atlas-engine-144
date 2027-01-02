# Changelog

## 1.1.0 — work-in-progress checkpoint

Partial code published for continued development. Known issues: STATUS.md.

## 1.0.1 — normals fix

- Fixed OBJLoader normals replication: when OBJ files have `vn` lines but fewer normals than vertices, normals are now replicated cyclically to match vertex count
- `geometry.attributes.normal.count` now correctly equals vertex count instead of number of `vn` lines
- Improved handling of edge cases: more normals than vertices, no `vn` lines (computes vertex normals), `v//vn` face format, quad faces

## 1.0.0 — work-in-progress checkpoint

Partial code published for continued development. Known issues: STATUS.md.
