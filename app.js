const express=require('express');
const path=require('node:path'); 
const {logger}=require('./middlewares/logger');
const {notFound}=require('./middlewares/not-found');
const {errorHandler}=require('./middlewares/error-handler');
const pagesRouter=require('./routes/pages.routes');
const coursesRouter=require('./routes/courses.routes');
const apiRouter=require('./routes/api.routes');
const calculatorRouter=require('./routes/calculator.routes');
const app=express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname,'views'));

app.locals.personal={
    fullName:'Aida Dushayeva',
    studentId:'253462',
    variant:10,
    domain:'University course platform',
};

app.use(express.urlencoded({extended:false}));
app.use(express.json({limit:'10kb'}))
app.use(express.static(path.join(__dirname, 'public')));
app.use(logger);
app.use('/courses', coursesRouter);
app.use('/calculator', calculatorRouter);
app.use('/api',apiRouter);
app.use('/',pagesRouter);
app.use(notFound);
app.use(errorHandler)

module.exports={app};