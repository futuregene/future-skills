# Work with the author's saved draw.io file

Follow `future-mcp` for tool schemas, calls, and JSONL sessions. When using the
private runtime from [setup](setup.md), route those commands through the launcher.
For example, substitute the resolved locations and run:

```sh
node "<skill-dir>/scripts/drawio-mcp.mjs" "<runtime-dir>" "<future-executable>" describe get_page
```

For tool calls, feed the launcher in `serve` mode from a UTF-8 JSONL file using the
shell's stdin mechanism or a subprocess pipe. This keeps page XML out of the command
line and allows complete responses to be captured to files. Each line contains one
tool request and the server exits when stdin closes.

```jsonl
{"tool":"list_pages","args":{"path":"<absolute-review-copy.drawio>"}}
{"tool":"get_page","args":{"path":"<absolute-review-copy.drawio>","page":"<page-id>"}}
```

Build a `set_page` request with the same `path` and `page` and a `content` string
containing the entire updated `mxGraphModel`. Serialize the request as JSON so XML
and label escapes are preserved. Restrict calls to user-selected files in the
workspace. The server replaces a page, so use scoped edits to the retrieved XML and
leave the other cells, layers, styles, and waypoints intact. When practical send
`set_page` and a follow-up `get_page` in the same session.

Compare the revised page with the source. Check the intended changes, endpoint
references, layout and annotations outside the requested edit, and preservation
of the other pages. If the author saved a newer source while you worked, re-read
it and prepare a new scoped revision. If you cannot identify the page or object
unambiguously, show what you found before applying a change.

[Official page tool contract](https://github.com/jgraph/drawio-mcp/tree/main/mcp-tool-server#list_pages--get_page--set_page)
