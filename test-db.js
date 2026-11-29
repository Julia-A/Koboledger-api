import {pool} from "./src/config/db.js"

const testConnection = async () => {
  try {
    const result = await pool.query("SELECT 1 AS connected")
    console.log(result.rows)
  }
  catch(err) {
    console.error("Database connection failed", err.message)
  }
  finally{
    await pool.end()
  }
}

testConnection()
