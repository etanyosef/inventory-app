const db = require('../db/queries/inventoryQueries');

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

exports.newBikePost = async (req, res) => {
    const { model_name, model_year, color, brand_id, category_id, status_id } = req.body;
    await db.createNewBike(model_name, model_year, color, brand_id, category_id, status_id);
    res.redirect('/');
}

exports.editBikeGet = async (req, res) => {
    const { id } = req.params;
    const bike = await db.getBike(id);
    const brands = await db.getBrands();
    const category = await db.getCategories();
    const status = await db.getStatus();

    console.log(bike[0])

    res.render('bikes/edit', {
        title: 'Bike',
        bike: bike[0],
        brands,
        category,
        status
    });
}

exports.editBikePost = async (req, res) => {
    const { id } = req.params;
    const { model_name, model_year, color, brand_id, category_id, status_id } = req.body;
    await db.updateBike(id, model_name, model_year, color, brand_id, category_id, status_id);
    res.redirect('/');
}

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