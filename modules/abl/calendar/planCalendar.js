const Ajv = require("ajv");
const addFormats = require("ajv-formats");
const ajv = new Ajv();
addFormats(ajv)
const db = require("../../dao/calendarDao");
const writeLog = require("../../writeLog");
const calendarDao = require("../../dao/calendarDao");

const requestSchema = {
    type: "object",
    properties: {
        idRequest: {type: "string"},
        startDate: {type: "string", format: "date-time"},
        finishDate: {type: "string", format: "date-time"}
    },
    required: ["idRequest", "startDate", "finishDate"]

}
const validate = ajv.compile(requestSchema)

async function planCalendarAbl(req, res) {

     //kontrola, zda jsou data z frontendu ve spravnem formatu
     const valid = validate(req.body);
     if(!valid) {
         return res.status(400).json({error: "Invalid data", details: validate.errors});
     }

    const idRequest = req.body.idRequest;
    const startDate = req.body.startDate;
    const finishDate = req.body.finishDate;
    const[existingVolunteer] = await db.promise().execute(
        "SELECT * FROM volunteer WHERE = idVolunteer",
        [req.user.id]
    )
    const idVolunteer = existingVolunteer[0].id;

    //Kontrola, zda je pocatectni datum nizsi nez konecne datum
    if (new Date(startDate) >= new Date(finishDate)) {
        return res.status(400).json({ message: "Start date must be earlier than finish date" });
    }

    //Kontrola, zda se cas neprekryva s jinym casem
    async function isTimeSlotAvailable(startDate, finishDate) {
        const [overlappingRows] = await db.promise().execute(
            `SELECT * 
             FROM calendar 
             WHERE 
                (startDate <= ? AND finishDate >= ?) OR
                (startDate <= ? AND finishDate >= ?) OR
                (startDate >= ? AND finishDate <= ?)`,
            [finishDate, startDate, startDate, finishDate, startDate, finishDate]
        );
    
        return overlappingRows.length === 0; // Pokud není žádný překryv, vrátí true
    }
    const isAvailable = await isTimeSlotAvailable(startDate, finishDate);
    if (!isAvailable) {
        return res.status(400).json({ message: "The selected time slot overlaps with an existing event." });
    }
    
    const requestData = {
        idRequest: idRequest,
        idVolunteer: idVolunteer,
        startDate: startDate,
        finishDate: finishDate
    }

    const result = await calendarDao.planCalendar(requestData);
    writeLog(`${req.user.id} ${req.user.name}: Planned the calendar event ${idRequest}`);
    res.json(result);
    
}

module.exports = planCalendarAbl;