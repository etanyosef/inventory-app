const db = require('../db/queries');

exports.categoryGet = async (req, res) => {
    const categories = await db.getCategories();
    console.log(categories)
    res.render('category', {
        title: 'Categories',
        categories
    });
}

exports.categoryNewGet = async (req, res) => {
    res.render('category/new', {
        title: 'New Category',
    });
}

exports.categoryNewPost = async (req, res) => {
    const { name, description } = req.body;
    await db.createNewCategory(name, description);
    res.redirect('/category');
}

exports.categoryDeletePost = async (req, res) => {
    const { id } = req.params;
    const count = await db.countBikesByCategoryId(id);

    console.log(count);

    if (count[0].count > 0) {
        const categories = await db.getCategories();
        return res.render('category', {
            title: 'Categories',
            errorMsg: 'This category currently has bikes. Please remove the bikes first.',
            categories,
        });
    }

    await db.deleteCategory(id);
    res.redirect('/category');
}

exports.categoryEditGet = async (req, res) => {
    const { id } = req.params;
    const category = await db.getCategory(id);
    
    if (!category[0]) {
        return res.status(404).render('404', {
            title: '404',
            errorMsg: 'Category not found'
        })
    }

    res.render('category/edit', {
        title: 'Edit Category',
        category: category[0],
    })
}

exports.categoryEditPost = async (req, res) => {
    const { id } = req.params;
    const { name, description } = req.body;
    await db.updateCategory(id, name, description);
    res.redirect('/category');
}

exports.categoryBikesGet = async (req, res) => {
    const { id } = req.params;

    // check if category exists
    const categoryExist = await db.getCategory(id);
    if (categoryExist.length <= 0) {
        return res.status(404).render('404', {
            title: 'Category',
            errorMsg: 'This category does not exist.',
            linkText: 'Add Category',
            linkBack: '/category',
        });
    }

    const bikes = await db.getBikesByCategory(id);
    const category = await db.getCategory(id);

    res.render('category/bikes', {
        title: `${category[0].name} Bikes`,
        bikes,
        category: category[0],
    })

}