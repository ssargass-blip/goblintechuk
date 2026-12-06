import assert from "node:assert/strict";
import test from "node:test";
import { productCardCopy } from "../app/lib/product-card.ts";

test("monitor cards retain the model and display only stated specs", () => {
  const title = 'iiyama G-MASTER GB2471HSU-W1 computer monitor 60.5 cm (23.8") 1920 x 1080 pixels Full HD LED White';
  assert.deepEqual(productCardCopy(title, "Monitors"), {
    name: "iiyama G-MASTER GB2471HSU-W1",
    specs: "23.8″ · 1080p",
  });
});

test("laptop cards distinguish RAM from storage", () => {
  assert.deepEqual(productCardCopy('Lenovo ThinkPad T14 14" WUXGA 16GB RAM 512GB SSD', "Laptops"), {
    name: "Lenovo ThinkPad T14",
    specs: "14″ · 16 GB RAM · 512 GB",
  });
  assert.equal(productCardCopy("MSI MAG 255F E20", "Monitors").specs, "");
});
