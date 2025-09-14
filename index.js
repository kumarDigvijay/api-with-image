const express = require('express')
const app = express()
const studentRoutes = require('./routes/student.route')
const connectDB = require('./config/database')
const { MulterError } = require('multer')

connectDB()

app.use(express.urlencoded({ extended: true }))
app.use(express.json())

app.use('/api/students', studentRoutes)

app.use((error,req,res,next)=>{
    if(error instanceof MulterError){
        return res.status(400).send(`image error ${error.message}: ${error.code}`)
    }else if(error){
        return res.status(500).send(`something went wrong:${error.message}`)
    }
    next()
})

const PORT =process.env.PORT
app.listen(PORT, () => {
    console.log(`server is on ${PORT}`);

})