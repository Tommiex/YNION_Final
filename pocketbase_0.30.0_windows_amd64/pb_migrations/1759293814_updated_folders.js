/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_1868868837")

  // update field
  collection.fields.addAt(3, new Field({
    "hidden": false,
    "id": "file2918953397",
    "maxSelect": 1,
    "maxSize": 0,
    "mimeTypes": [],
    "name": "thumbnail",
    "presentable": false,
    "protected": false,
    "required": false,
    "system": false,
    "thumbs": [],
    "type": "file"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_1868868837")

  // update field
  collection.fields.addAt(3, new Field({
    "hidden": false,
    "id": "file2918953397",
    "maxSelect": 1,
    "maxSize": 0,
    "mimeTypes": [],
    "name": "thumnail",
    "presentable": false,
    "protected": false,
    "required": false,
    "system": false,
    "thumbs": [],
    "type": "file"
  }))

  return app.save(collection)
})
