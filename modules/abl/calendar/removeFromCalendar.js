const Ajv = require("ajv");
const ajv = new Ajv();
const db = require("../../dao/calendarDao");
const writeLog = require("../../writeLog");
const calendarDao = require("../../dao/calendarDao");

const requestSchema = {
    type: "object",
    properties: {
        idRequest: {type: "string"}
    },
    required: ["idRequest"]

}
const validate = ajv.compile(requestSchema)

async function removeFromCalendarAbl(req, res) {

     //kontrola, zda jsou data z frontendu ve spravnem formatu
     const valid = validate(req.body);
     if(!valid) {
         return res.status(400).json({error: "Invalid data", details: validate.errors});
     }

     const idRequest = req.body.idRequest

    //Kontrola, zda request existuje
    const[existingDate] = await db.promise().execute(
        "SELECT * FROM calendar WHERE = ?",
        [idRequest]
    )
    if(existingDate.length === 0) {
        return res.status(400).json({message: "Request wasn't planned"})
    }

    //Kontrola, zda je request muj, abych nemohl mazat cizi kalendare
    const date = existingDate[0];

    const[existingVolunteer] = await db.promise().execute(
        "SELECT * FROM volunteer WHERE = idVolunteer",
        [req.user.id]
    )
    const idVolunteer = existingVolunteer[0].id;

    if(date.idVolunteer !== idVolunteer) {
        return res.status(400).json({message: "You can only change your own calendar"})
    }


    const requestData = {
        idRequest: idRequest
    }
    const result = await calendarDao.removeFromCalendar(requestData);
    writeLog(`${req.user.id} ${req.user.name}: Removed the calendar event ${idRequest}`);
    res.json(result)
    
}

module.exports = removeFromCalendarAbl;