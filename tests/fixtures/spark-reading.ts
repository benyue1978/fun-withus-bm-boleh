export const sparkFixture = {
  "contentVersionRef": {
    "id": "pack-test",
    "checksum": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
  },
  "editions": [
    {
      "id": "edition-01",
      "puzzleInstanceId": "puzzle-01",
      "sparkId": "spark-01"
    }
  ],
  "puzzles": [
    {
      "id": "puzzle-01",
      "editionId": "edition-01",
      "steps": [
        {
          "targetId": "target-01"
        }
      ]
    }
  ],
  "sparks": [
    {
      "id": "spark-01",
      "editionId": "edition-01",
      "title": "At the morning stall",
      "body": "Pagi itu, Aina singgah di gerai sebelum menaiki bas. 🥥 Dia mahu kuih dibungkus untuk perjalanan. Penjual itu bertanya sama ada Aina mahu makan di situ. Aina menerangkan bahawa dia perlu segera pergi ke stesen. Penjual membungkus kuih dengan kemas dan menyerahkan bungkusan kecil itu. Aina mengucapkan terima kasih lalu berjalan ke perhentian. Di sana, dia menyimpan bungkusan itu di dalam beg supaya mudah dibawa bersama.",
      "highlightRefIds": [
        "highlight-01"
      ]
    }
  ],
  "highlightRefs": [
    {
      "id": "highlight-01",
      "sparkId": "spark-01",
      "targetId": "target-01",
      "locale": "ms-MY",
      "startOffset": 69,
      "endOffset": 78,
      "bodyChecksum": "e4682ff0106c725def28e887b5a7a111ba5dcc85468f6598e81c874f8f52e371"
    }
  ],
  "targets": [
    {
      "id": "target-01",
      "glosses": [
        {
          "locale": "en",
          "text": "to be wrapped for takeaway"
        }
      ]
    }
  ]
};
