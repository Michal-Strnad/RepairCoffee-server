const db = require("../db");

async function createCategory(requestData) {
    await db.promise().execute(
        "INSERT INTO category (category, description) VALUES (?, ?)",
        [requestData.category, requestData.description]
    );
    return {status: 200, message: "Category was created"};
}

async function deleteCategory(requestData) {
    await db.promise().execute(
        "DELETE FROM category WHERE id = ?",
        [requestData.idCategory]
    );
    return {status: 200, message: "Category was deleted"};
}

async function getCategories() {
    const [categories] = await db.promise().execute(
        "SELECT * FROM category"
    );
    return categories;
}

module.exports = {
    createCategory,
    deleteCategory,
    getCategories
}