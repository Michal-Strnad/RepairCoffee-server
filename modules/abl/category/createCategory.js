const Ajv = require("ajv")
const ajv = new Ajv();
const db = require("../../db")
const writeLog = require("../../writeLog");
const categoryDao = require("../../dao/categoryDao");

const requestSchema = {
    type: "object",
    properties: {
        category: {type: "string"},
        description: {type: "string"}
    },
    required: ["category", "description"]

}
const validate = ajv.compile(requestSchema)

async function createCategoryAbl(req, res) {

    //kontrola, zda jsou data z frontendu ve spravnem formatu
    const valid = validate(req.body);
    if(!valid) {
        return res.status(400).json({error: "Invalid data", details: validate.errors});
    }

    const id = req.user.id
    const category = req.body.category;
    const description = req.body.description;

    //zjistit, zda je uzivatel admin
    const [existingAdminUser] = await db.promise().execute(
        "SELECT id, name, role, email, picture, google_sub, user_password FROM users WHERE id = ?",
        [id]
    );
    const adminUser = existingAdminUser[0];
    if(adminUser.role != 'admin') {
        return res.status(400).json({ message: "You are not admin to perform this command" })
    }

    //zjistit, zda kategorie jiz existuje
    const [existingCategory] = await db.promise().execute(
        "SELECT id, category, description FROM category WHERE category = ?",
        [category]
    );
    if(!existingCategory.length === 0) {
        return res.status(400).json({ message: "Category already exists" })
    }

    const requestData = {
        category: category,
        description: description
    }

    const result = await categoryDao.createCategory(requestData)
    writeLog(`User ${req.user.id} ${req.user.name}: Created the category ID ${category}`)
    res.json(result);
}

module.exports = createCategoryAbl;