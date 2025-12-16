import {
  DocHandle,
  Repo,
  isValidAutomergeUrl,
  BroadcastChannelNetworkAdapter,
  WebSocketClientAdapter,
  IndexedDBStorageAdapter,
  RepoContext,
} from "@automerge/react"

import React, { Suspense } from "react"
import { ErrorBoundary } from "react-error-boundary"
import ReactDOM from "react-dom/client"
import { App } from "./App.js"
import { State } from "./types.js"
import "./index.css"

console.log("hello from main.tsx!!!!!")
localStorage.debug = '*'
console.log("localStorage.debug", localStorage.debug)

  //  const storage = await (async () => {
  //   try {
  //     if (typeof window !== "undefined" && window.indexedDB) {
  //      return new IndexedDBStorageAdapter("automerge-repo-demo-todo")
  //     }
  //   } catch (e) {
  //     console.warn("No indexedDB available, defaulting to memory", e)
  //   }
  // })()`

function getStorage() {
  console.log("getStorage ENTER")
  const storage = new IndexedDBStorageAdapter("automerge-repo-demo-todo")
  console.log("getStorage EXIT with storage", storage)
  return storage
}

const repo = new Repo({
  network: [
    new BroadcastChannelNetworkAdapter(),
    new WebSocketClientAdapter("wss://sync.automerge.org/"),
  ],
  // storage: new IndexedDBStorageAdapter("automerge-repo-demo-todo"),
  storage: getStorage(),
})

console.log("repo", repo)

declare global {
  interface Window {
    handle: DocHandle<unknown>
    repo: Repo
  }
}

const rootDocUrl = `${document.location.hash.substring(1)}`
console.log("rootDocUrl", rootDocUrl)
let handle
if (isValidAutomergeUrl(rootDocUrl)) {
  console.log("rootDocUrl is valid")
  try {
    console.log("try to find handle in repo")
    const promise = repo.find(rootDocUrl)
    console.log("waiting on promise:", promise)
    handle = await promise
    console.log("handle found in repo:", handle)
  } catch (e) {
    console.warn("Failed to find document", rootDocUrl, e)
    // if we can't find the document, create a new one
    handle = repo.create<State>({ todos: [] }) 
    console.log("handle created", handle)
  }
} else {
  handle = repo.create<State>({ todos: [] })
  console.log("handle created", handle)
}
const docUrl = (document.location.hash = handle.url)
window.handle = handle // we'll use this later for experimentation
window.repo = repo

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <RepoContext.Provider value={repo}>
    <React.StrictMode>
      <ErrorBoundary fallback={<div>Something went wrong</div>}>
        <Suspense fallback={<div>Loading...</div>}>
          <App url={docUrl} />
        </Suspense>
      </ErrorBoundary>
    </React.StrictMode>
  </RepoContext.Provider>
)
