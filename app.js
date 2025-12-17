const express = require('express');
const cors = require('cors');
const multer = require('multer')
const app = express();
const path = require('path')
const dotenv = require('dotenv');
dotenv.config()


const port = process.env.PORT
    
app.use(cors());
app.use(express.json());    
app.use(express.urlencoded({extended:true}));

app.use('/public', express.static(path.join(__dirname, 'public')));

app.get('/',(req,res)=>{
    res.status(404).json({success: false, message: "เปิดบริการแล้วจ้าาาา"});
});

app.use('/auth',require("./routes/authroutes"));
app.use('/users',require("./routes/usersroute"));
app.use("/posts", require("./routes/postroutes"));


app.listen(port,()=>{
    console.log(`server started at port ${port}`);
}); 