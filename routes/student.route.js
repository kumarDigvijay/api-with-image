const express = require('express')
const router = express.Router()
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const Student = require('../models/student.model')

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, './uploads')
    },
    filename: (req, file, cb) => {
        const newFileName = Date.now() + path.extname(file.originalname)
        cb(null, newFileName)
    }
})

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true)
    } else {
        cb(new Error('only images are allowed'), false)
    }
}
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limit: {
        fileSize: 1024 * 1024 * 3
    }
})


//get all students
router.get('/', async (req, res) => {
    try {
        const students = await Student.find()
        console.log(students);
        res.json(students)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})
//get a single student
router.get('/:id', async (req, res) => {
    try {
        const student = await Student.findById(req.params.id)
        if (!student) return res.status(400).json({ message: "student not found" })
        res.json(student)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

//add new student
router.post('/', upload.single('profile_pic'), async (req, res) => {
    try {
        // const newStudent = await Student.create(req.body)
        const student = new Student(req.body)
        if (req.file) {
            student.profile_pic = req.file.filename
        }
        const newStudent = await student.save()
        res.status(201).send(newStudent)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

//update student
router.put('/:id', upload.single('profile_pic'), async (req, res) => {
    try {
        const existingStudent = await Student.findById(req.params.id)
        if (!existingStudent) {
            if (req.file.filename) {
                const filepath = path.join('./uploads', req.file.filename)
                fs.unlink(filepath, (err) => {
                    if (err) console.log('Failed to Delete images:', err);
                })
            }
            return res.status(400).json({ message: 'student not found' })
        }

        if (req.file) {
            if (existingStudent.profile_pic) {
                const oldimagepath = path.join('./uploads', existingStudent.profile_pic)
                fs.unlink(oldimagepath, (err) => {
                    if (err) console.log('failded to delete old image:', err);
                })
            }
            req.body.profile_pic = req.file.filename
        }
        const updatedStudent = await Student.findByIdAndUpdate(req.params.id, req.body,
            { new: true }
        )
        res.json(updatedStudent)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})
//delete student
router.delete('/:id', async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id)
        if (!student) return res.status(400).send({ message: "student not found" })
        if (student.profile_pic) {
            const filepath = path.join('./uploads', student.profile_pic)
            fs.unlink(filepath, (err) => {
                if (err) console.log('Failed to delete file:', err);

            })
        }
        res.json({ message: "student deleted" })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})
module.exports = router