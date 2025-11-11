/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_3446931122")

  // add field
  collection.fields.addAt(5, new Field({
    "hidden": false,
    "id": "file4274335913",
    "maxSelect": 1,
    "maxSize": 0,
    "mimeTypes": [
      "application/pdf",
      "image/jpeg",
      "image/vnd.mozilla.apng"
    ],
    "name": "content",
    "presentable": false,
    "protected": false,
    "required": true,
    "system": false,
    "thumbs": [],
    "type": "file"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_3446931122")

  // remove field
  collection.fields.removeById("file4274335913")

  return app.save(collection)
})
