const db = require('../db/queries');

exports.brandsGet = async (req, res) => {
    const brands = await db.getBrands();
    console.log(brands)
    res.render('brands', {
        title: 'Brands',
        brands
    });
}

exports.brandNewGet = (req, res) => {
    res.render('brands/new', {
        title: 'New Brand'
    });
}

exports.brandNewPost = async (req, res) => {
    const { name, description, origin } = req.body;
    await db.createNewBrand(name, description, origin);
    res.redirect('/brand');
}

exports.brandEditGet = async (req, res) => {
    const { id } = req.params;
    const brand = await db.getBrand(id);

    if (!brand[0]) {
        return res.status(404).render('404', {
            title: 'Brand not found',
            errorMsg: 'This brand does not exist.',
            linkText: 'Add Brand',
            linkBack: '/brand',
        });
    }

    res.render('brands/edit', {
        title: 'Edit Brand',
        brand: brand[0],
    });
}

exports.brandEditPost = async (req, res) => {
    const { id } = req.params;
    const { name, description, origin } = req.body;

    await db.updateBrand(id, name, description, origin);
    res.redirect('/brand');
}

exports.brandDeletePost = async (req, res) => {
    const { id } = req.params;
    const count = await db.countBikesByBrandId(id);

    console.log(count)

    if (count[0].count > 0) {
        const brands = await db.getBrands();
        return res.render('brands', {
            title: 'Brands',
            errorMsg: 'This brand currently has bikes. Please remove the bikes first.',
            brands
        });
    }

    await db.deleteBrand(id);
    res.redirect('/brand');
}

exports.brandBikesGet = async (req, res) => {
    const { brand } = req.params;

    // check if the brand exists
    // if not return 404
    const brandExist = await db.getBrandByName(brand);
    if (brandExist.length <= 0) {
        return res.status(404).render('404', {
            title: `${brand}`,
            errorMsg: 'This brand does not exist.',
            linkText: 'Add Brand',
            linkBack: '/brand',
        });
    }
    // if it exist get bikes from brand
    const bikes = await db.getBikesByBrand(brand);

    res.render('brands/bikes', {
        title: `${brand} Bikes`,
        bikes,
        brand: brandExist[0],
    });
}