/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_1868868837")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.id != \"\"",
    "listRule": "@request.auth.id != \"\"",
    "viewRule": "@request.auth.id != \"\""
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_1868868837")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.id != \"\"\n",
    "listRule": "",
    "viewRule": "@request.auth.id != \"\"\n"
  }, collection)

  return app.save(collection)
})
