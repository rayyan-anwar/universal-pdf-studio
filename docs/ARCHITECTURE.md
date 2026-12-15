# Architecture

```text
apps/web       Next.js conventional browser workspace
apps/desktop   Tauri 2 + React circular FileDock
packages/pdf-core  shared file classification and operation metadata
```

The web application must remain simple and must not show the circular launcher. The circular FileDock is exclusive to the installed desktop application.

## FileDock flow
1. User selects a category or drops a file on a category.
2. Classify using extension/MIME hints, then validate signature and parseability before processing.
3. Show only compatible operations.
4. Open the selected operation workspace with the file preloaded.
5. Process locally where practical and provide preview/download.

Both shells must use shared processing engines. Do not duplicate algorithms.