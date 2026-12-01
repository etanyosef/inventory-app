const db = require('../db/queries');
const { body, params, validationResult, matchedData } = require('express-validator');

const alphaErr = 'must only container letters.';
const modelNameLengthErr = 'must be between 2 and 50 characters.';
const colorLengthErr = 'must be between 2 and 20 characters.';

const validateBike = [
    body('model_name').trim()
        .isLength({ min: 2, max: 50 }).withMessage(`Model name ${modelNameLengthErr}`)
        .escape(),
    body('model_year').trim()
        .isInt({ min: 1000, max: 9999}).withMessage('Must be a valid year.')
        .escape(),
    body('color').trim()
        .isAlpha('en-US', { ignore: ' ' }).withMessage(`Color ${alphaErr}`)
        .isLength({ min: 2, max: 20 }).withMessage(`Color ${colorLengthErr}`)
        .escape(),
    body('brand_id').trim()
        .isInt({ min: 1 }).withMessage('Please select a valid brand.')
        .escape(),
    body('category_id').trim()
        .isInt({ min: 1 }).withMessage('Please select a valid category.')
        .escape(),
    body('status_id').trim()
        .isInt({ min: 1 }).withMessage('Please select a valid status.')
        .escape(),
];

exports.inventoryGet = async (req, res) => {
    const bikes = await db.getAllBikes();
    console.log(bikes);
    res.render('index', {
        title: 'My Bikes',
        bikes,
    });
}

exports.newBikeGet = async (req, res) => {
    const brands = await db.getBrands();
    const category = await db.getCategories();
    const status = await db.getAllStatus();

    res.render('bikes/new', {
        title: 'Add Bike',
        brands,
        category,
        status,
    });
}

exports.newBikePost = [
    validateBike,
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            const brands = await db.getBrands();
            const category = await db.getCategories();
            const status = await db.getAllStatus();

            console.log(matchedData(req))

            return res.status(400).render('bikes/new', {
                title: 'Add Bike',
                brands,
                category,
                status,
                errors: errors.array(),
                data: matchedData(req),
            });
        }

        const { 
            model_name, model_year, color, brand_id, category_id, status_id 
        } = matchedData(req);
        await db.createNewBike(model_name, model_year, color, brand_id, category_id, status_id);
        res.redirect('/');
    }
]

exports.editBikeGet = async (req, res) => {
    const { id } = req.params;
    const bike = await db.getBike(id);
    const brands = await db.getBrands();
    const category = await db.getCategories();
    const status = await db.getAllStatus();

    console.log(bike[0])

    res.render('bikes/edit', {
        title: 'Edit Bike',
        bike: bike[0],
        brands,
        category,
        status
    });
}

exports.editBikePost = [
    validateBike,
    async (req, res) => {
        const { id } = req.params;

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            const bike = await db.getBike(id);
            const brands = await db.getBrands();
            const category = await db.getCategories();
            const status = await db.getAllStatus();

            return res.status(400).render('bikes/edit', {
                title: 'Edit Bike',
                bike: bike[0],
                brands,
                category,
                status,
                errors: errors.array(),
                data: matchedData(req),
            });
        }

        const { 
            model_name, model_year, color, brand_id, category_id, status_id 
        } = matchedData(req);
        await db.updateBike(id, model_name, model_year, color, brand_id, category_id, status_id);
        res.redirect('/');
    }
]

exports.deleteBikePost = async (req, res) => {
    const { id } = req.params;
    await db.deleteBike(id);
    res.redirect('/');
}

exports.searchGet = async (req, res) => {
    const { bike } = req.query;
    const bikes = await db.searchBikes(bike);

    if (!bikes[0]) {
        return res.render('index', {
            title: 'Search Result',
            errorMsg: 'No bike(s) found.',
            linkText: 'Add bike',
            linkBack: '/bikes/new',
            bikes: []
        });
    }

    res.render('index', {
        title: 'Search Result',
        bikes
    });
}