# Culinary Inventory & Spoilage Control System (CISCS)

**Student Name:** MUDAHINYUKA ESENGO Alkad
**Student ID:** 28978
**Course:** INSY 8311 - Database Development with PL/SQL
**Instructor:** Eric Maniraguha

## 1. Problem Statement
Restaurants lose significant revenue due to ingredient spoilage and untracked inventory. Many rely on manual tracking, leading to unnoticed spoilage, inaccurate stock levels, and inefficient reordering.

## 2. Objectives
- **Main Objective:** Develop an automated PL/SQL database system to track restaurant inventory and minimize food waste.
- **Specific Objectives:**
  1. Track ingredient quantities, shelf-life, and suppliers.
  2. Automate stock deduction based on daily menu sales.
  3. Generate automated reorder alerts and spoilage logs.

## 3. Data Source
Synthetically generated dataset containing 500 records of restaurant orders, ingredients, and suppliers. (Formatted as a messy CSV to demonstrate normalization).
- **Dataset Card:** [data/dataset_card.md](data/dataset_card.md)

## 4. Planned Innovation
**Option:** Analytics Dashboard
**Tool:** Power BI (or Tableau)
**Description:** A live dashboard connected to the Oracle database to visualize current stock levels, expiring items, and monthly waste costs for management.

## 5. Planned Database Tables (3NF)
- `Suppliers` (SupplierID, Name)
- `Ingredients` (IngredientID, Name, SupplierID, Current_Stock, Min_Threshold)
- `Orders` (OrderID, OrderDate, TotalPrice)
- `Menu_Items` (MenuItemID, Name, Price)
- `Order_Items` (OrderID, MenuItemID, IngredientID, Quantity)

## 6. Planned PL/SQL Features
- **Procedures:** `process_sale` (deducts stock), `generate_purchase_order` (compiles low-stock items).
- **Functions:** `calculate_inventory_value`, `get_spoilage_rate`.
- **Triggers:** `trg_auto_spoilage_log` (logs expired food), `trg_min_stock_alert` (flags low stock).
- **Cursors & Bulk Processing:** Explicit cursors for expiring items report; `BULK COLLECT` and `FORALL` for end-of-day sales batch processing.
- **Exceptions:** Custom `RAISE_APPLICATION_ERROR` for out-of-stock sales.

## 7. References (APA)
See [docs/research/research_log.md](docs/research/research_log.md) for the full list of 6 sources.

---
## Phase I – Business Process Modeling
- **Selected Business Process:** Culinary Inventory & Spoilage Control
- **Modeling Tool Used:** draw.io
- **Published Diagram Link:** https://viewer.diagrams.net/?tags=%7B%7D&lightbox=1&highlight=0000ff&edit=_blank&layers=1&nav=1&dark=auto#R%3Cmxfile%3E%3Cdiagram%20name%3D%22Page-1%22%20id%3D%22WI2fTrZL33F1dNS5kfDi%22%3E7V1bc6M4Fv41rpp5mC1zx4%2BOnfSktjvJdKZ3p%2FclRYxis40Rw6WT7K9fSYDNRQhzEzgmPVM2AgnpXL5zpHMkz6TV%2Fu2TZ7i7L9AE9kycm28zaT0TRUFSdPSBS96jEk1VooKtZ5nxQ8eCR%2Bt%2FIC6cx6WhZQI%2F82AAoR1YbrZwAx0HbIJMmeF58DX72Au0s291jS0oFDxuDLtY%2Bm%2FLDHZRqa7Mj%2BW%2FA2u7S94szOM7eyN5OC7wd4YJX1NF0vVMWnkQBtG3%2FdsK2Jh4CV2iejcldw8d84ATUCp884F3%2F%2FxfTBNxbhvPiC%2FkobiabTjBt729NgIjLteuZqI6EyVEeQl9nZP%2F1L9D3L8rEz93uJpJy8zdmTz3A8MLwr09U1aO%2F8NyUL%2BMPR518I5IiT89a0N9APwdAmcDvgDfR8Rc2tbWwfxEowJe4WFCQ8vZYlYatg%2FyD5jgxQjt4AY6wZ2xxy9eepZBXkr%2B11a3zk%2FUNPTe0b0vhoNe6aFS0g4eAnlKWn4FG2D9xPXXwEZfyOMvHsTveAxd17ZQNTTw6OnVDmx%2BoDt%2FhIZtBe8RbYy9GxESlToBLo6et15Q2S%2B3frbt6zfX8gDi7c2vWMR3ABPhl%2B%2FA%2F5W8I2IH7lfM0VTV9LtQMQhwt9EAoGdGd23Co%2Fhzff35%2Bs9rdLWNS6PPeCzkPX4AXXwFMIFRL%2B5gthPfXCQO%2BM5jAMm4LXzv8d0PwJ7yxtXX62XpG4FjIoIc2fM7MHCvEUVfYraQUf%2B0wGtCpYj9t84W0ctCvPQp70SvXJe8MaL%2F0gOFRh5daNnVPPgMt6mHxfkNhDRCs4ddQtoHD2CNxrIJnBD3ENHUL9CKCGjE37Vh2VgKHhFk0SjB7EZM9IfPCDYe%2F%2Fh85OKB9Ilof7Ecax9i9v6584C%2FQzjaiO5E7hO5OdbG7T8dWq7iwCfgAC8SwYfQ2%2BwMQsx7z0RKiTTeBl7QFUNWCEksJ8T37qC3NzAE37v47RZ0aIxZAzMkGpqVrWfUR8wu6ETKablUbn17WDO4lRn5tUPaeyEy8E5adaEXpDib6DGCZ9RDjL1HxBZXDLRHxvTF2ubx3gmxATpW0iJzcrBIP1%2FAnXO9%2F%2Bcf96v%2FzEO4DG9F8TfhYOkOFiw21cZzYmPnRVMWW7fIepCSrQdDDHKBZzh%2B9OgVDB0T23cBlSNSB7eo6fjSRhIGzE9RpTXuL2ngwTBNjB%2FooWjg%2BC0IRwPwlnpx3N9PAO5BQDDWiN2I7aHoaGnRl3hsyWXK9jJtMc0WZczzbUxadAme1Hn25hUSqccjgfxXa4%2BfI%2FyzbcP1rYjCeKDEtsXelYQLXizbXkEbIiu2diCplTRwQ7kVePAHSAqxBOj43%2BFO4hoJ%2F1Bw20hnUs%2FOyV9cHveB1CXX8QDw%2FV2wt2P2HZylpN6Nscc4J60je56wLk2Lfxl2CCoIy5RVWSwKa1ooywU8I6kXyYgTdGiX8pN1OXZEX49OtSLgXpPSuCExcbPjyYOQQEU%2F6pj2PRhqKExqeKIaFgjKVj9pUr8B1U%2BS1Zz6aepBIfkoYNEPZaihOKnhiWpYQla2MsqTMg6ojLKmZlRREOY6T02kKx5h2BPbDUVvs1wf5LiJKC6SPxrfjnfayfkpYq10ItY8BllTihJ5SAlRUhQ3ouRFSBlAhMAT231CE9UlXrZFVxvb8H1rg%2Bd2TrIyrDP1nkpNg6woouaiFUUERKH3E6%2FyEAZ4eA55uEqDAdF4GHob8AA8CxEGeI%2BusYlmj%2FhhpAxbEJTcbC2oalFQgVlYqz5RcskwKtUiK%2BIfihHRIywKaHQV84BtBHglOBNYoChMXPUBWk6Q0jkhp3NaTufigUW10sv9VQ0tcg3FRMg3RPT3MJ6WKn3SqjhV7Y0NXi97YvtsRxHALDeefWiHAVh6m0QScOnhSlSK8Hsj4H81fIM58Q1ed1YAsNjgdl89w81JoJiSXhu84CUxPxKyz%2BQq0oZ2xut02rJxIy3HzQ3cZbCipomV5IKJFRZaxsbKwiI%2FZcorKh8rK01W9hRt0blaWe3ireyCi5VFetiNlRXlXEM8rOyJ0WSWnZUnO1uGCnWoy8aOtCxPlrZ3S6tmV0RkSWGrKh87qwxtZ9Gn9%2F7Xgavk8nvMEHKxfstcvcdXZ2GflXlRx3q0z4sh7PMZMLDSrislOt21Xdf0juz6ItcQD7tenvJFBxfTMvbQMZ80JsQgBHbx1x14M7Y4%2FeHKTVh5LD1wV2xkPqpMRRcR%2BwrisGGCkmXSJFhxZqSsu0JMMaqinjWqiszWk26N6necA0W3q%2FrQdjXPFExsa2PYy%2FjBZxgEcI9ukPE8QN%2FCnvfRVwJvVvBXAtzo%2B%2FcjwqOrI6bjixMgvScbfOAAW79EnmZYocRbJn53brIlOmJQTXYMD79VWXDEJCOdLudig%2BqXG3hJz9plSZjnkCVqkV47j1ZJ7druQaEbksjfPWiQ2r0SZ8skoRt9v8rpem5RQGAHbi9jIlq6%2Bt4V8dlA2k2K02Wwqv2agahKGfwSFTW3Ol%2FQdD5pFNB9Eiri4IcMg8QrxeYuwKnf48ysULpJGBpo3HVdabEoa2JG1CRNywqarvIXNPAksCOuHyv80EJ4KWlBPTq40hAO7qjWi2S6jrVcLyr4cWpO6Ro7hHnt5eEQ3sFSrR48utt4tuRFIHqYLgnjmC6VQEfCAjZ4cE3VOrPZ8Uj5XY1QdfLB%2Bpoeq3Kb6bGii9TatdGw0I0hpsdVm47JdCze4nnCXJgdt7uMCVYJ6DWkNBsjp7Q0rhNfIbuur0gLtgZzmo2oQ%2Fst5zEb4ZqVplx8VprSSVZaW%2BMux159mRVeyFpu8SpXo8IdKFjxppMjSkfEAcLpJxwKQiwVOZLiBI9gMXkE5avjzUjNRrkpf46rSyBld4PpklilxXycArFiP%2BGUgdXKmVC5ptApUwpdQydE7SeFjmKsk53zHdh9PdcUD7vPPrmLjjJJKl0ehT5mLt0pFGJjxpRP1zCfTskGnHVNYCsMt3w68XxDBuNMsGqVUBdBMC%2BjrJ5XyGCc%2FK424GNIqNOV3KLCQs5BC2uJoABXi4b76PLdUIQB4qdl53TWixSIU6SgFOxqUpgNiVNqHNftdIknEreiqRpbY7v1VMpzG8TBYwQfLdbdJrdBpWT1TY7KuPld7akodMjg6qkIcymLOPVcFWGeTL%2Fa%2BiqFjgzirJQc%2FM30TNh7pC7DEpYdecggJxvwujkg7jKI34EbImWPHF2o%2BfNzenZE6Bq2B0jjn8SKkOAO7p9Dvxnres%2FHVylZiU0EmcMg26%2B7JUWJFElKXoqUQdLvpRHFtmbpwMgxTjJ8aKSFjFOyynr0TgdJ2z8DBlY7nCpdq%2FtNsCksQql6DQezUDt%2FWurJYbMiGKkDpMuUQhQ7JMZTwoXRSngLiOKay6cOco7rGTBwpBBVnHvWwqhi9cYgpRT87lGBFPtAOx4ynkSjDus632fHFZ%2FaazwjAihKGl6PAKUOAlDjZl4lOGnpHK4%2Bc4MUvSl%2BFJpS58McUF3yq3j1gn7SFPRjHVRdj8ZM%2BNEo6YnTeluPYb%2FsxiBdkar0ltNKyeBhv7Ow1holM68%2Fa538WMHlbg3SxCGmBRRrGm%2FgKw1iSarMrlIxlaC9smlAjdIXJdcWz3O0y366ts7uIKkiFHAR5qfiRO1adGajXFrrJqegb6cAjSbjFAhichJymfry8QnkEUVPRruxpIUvQcm469GXEIfwJc6AgdU%2BSD%2BHJdHMtN7wfG1KW9p8qCO2T%2Fh1eTriJLuE5BwifcxdQvVoxUaSbs7%2BOzfCdrBfKNmLd7C8en4%2BXtAjbluG5GnL0Ii2DGlcjyjU5CGs9Qfjd7VlrxN07C0RV0wUPUEcsc4pYzTIyv828cluRKEriSnm6UR8Ag7wohOwHlC%2Fd0hb0dd7z8Q%2FwDhf2kgo60cU5CmiUAqA7QjORs2OsiAvgj0drCQk5z8krQhCARzyKs1rY5E8eITho200abOxSOOaunlm7sxI%2BV3tz%2Bh01ODrz8jJYc3N%2FBlZzudrNvdnCl0Zwp9ZITG0nBDb1Dvo7Q2savcutrhI2thbjORpi1F52OMEsrIhkJIaOvkmPaY%2BZH%2BqW5AW%2BRPQevZN6KoW7TWSKwKMo95rpHV0lN857jUSJKUgRv2e8lPm4CojCpfNpJEmgjcXcp3rQXraMImy42dgtRM6yGm%2BxaWretvZC9W1hqfz0vAovzV%2ByFR%2BhR1cm7artEQpvgmC%2BqAoNV4GjhWlChPSeihVqN4cpbT8T%2FGNC6WmDUe9IZTIFaGGOZB43MyrRCe9zlmGrVKO9HljBCm2JQ5wcM8amCEpy563%2B4z0wkSfEP92zlewsdzUHplvD%2BvToobKFDUshZpuCM%2BGqulMQq7Rw0UueigKFQrOaWFl8MjheRh2rmcF6hf%2FI6p6nWP82hlptWkAjNJWfosx55Sea4dYh5cZ3sD6TmyEC72AbYa1yQyfkLzDJC0bOqZT9%2FiGwvIbfpIEiTIl5WRo2eHmj4XvLQwt1x8c1gc5U2hUhrbObwG3MrQLobs9t4v8%2Ft3h1tP8ALpPCjvCjd5muT6IcJBsA8ECFWDLUkBpkfzRpOx4p%2Fegt97NT9oONO66cXCxOFsTszZEKhwlUZDAZlYEFXkQBmlpRRZ29wWaWOqu%2Fw8%3D%3C%2Fdiagram%3E%3C%2Fmxfile%3E#%7B%22pageId%22%3A%22WI2fTrZL33F1dNS5kfDi%22%7D
- **Process Explanation:** [docs/business_process/business_process_explanation.pdf](docs/business_process/business_process_explanation.pdf)

## Phase II – Data Sourcing & Normalization
- **Normalization Proof:** [docs/design/normalization.md](docs/design/normalization.md)
- **ERD Diagram:** [docs/design/erd.png](docs/design/erd.png)
- **Data Dictionary:** [docs/design/data_dictionary.md](docs/design/data_dictionary.md)

## Phase V – PL/SQL Development
- **Design Answers:** [database/plsql/README.md](database/plsql/README.md)
- **Procedures:** [database/plsql/procedures/01_process_sale.sql](database/plsql/procedures/01_process_sale.sql)
- **Functions:** [database/plsql/functions/01_calculate_inventory_value.sql](database/plsql/functions/01_calculate_inventory_value.sql)
- **Packages:** [database/plsql/packages/01_ciscs_pkg.sql](database/plsql/packages/01_ciscs_pkg.sql)
- **Analytics:** [database/plsql/analytics/window_functions.sql](database/plsql/analytics/window_functions.sql)

## Phase VI – Advanced Programming and Auditing
- **Audit Table:** [database/triggers/01_audit_table.sql](database/triggers/01_audit_table.sql)
- **Triggers:** [database/triggers/02_triggers.sql](database/triggers/02_triggers.sql)
