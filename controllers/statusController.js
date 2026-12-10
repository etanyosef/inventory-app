const db = require('../db/queries');

const { body, validationResult, matchedData } = require('express-validator');

const validateStatus = [
    body('status').trim()
        .isAlpha('en-US', { ignore: ' ' }).withMessage('Status name must only contain letters.')
        .isLength({ min: 2, max: 20 }).withMessage('Status name must be between 2 and 20 characters')
        .escape(),
];

exports.statusGet = async (req, res) => {
    const statuses = await db.getAllStatus();
    res.render('status', {
        title: 'Status',
        statuses
    });
}

exports.statusNewGet = (req, res) => {
    res.render('status/new', {
        title: 'New Status'
    });
}

exports.statusNewPost = [
    validateStatus,
    async (req, res) => {
        const errors = validationResult(req);
        if(!errors.isEmpty()) {
            return res.status(400).render('status/new', {
                title: 'New Status',
                errors: errors.array(),
                data: matchedData(req),
            })
        }

        const { status } = matchedData(req);
        await db.createNewStatus(status);
        res.redirect('/status');
    }
]

exports.statusEditGet = async (req, res) => {
    const { id } = req.params;
    const status = await db.getStatus(id);

    if (!status[0]) {
        return res.status(404).render('404', {
            title: 'Status not found',
            errorMsg: 'This status does not exist',
            linkText: 'Add Status',
            linkBack: '/status',
        });
    }

    res.render('status/edit', {
        title: 'Edit Status',
        status: status[0],
    });
}

exports.statusEditPost = [
    validateStatus,
    async (req, res) => {
        const { id } = req.params;

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            const status = await db.getStatus(id);

            return res.status(400).render('status/edit', {
                title: 'Edit Status',
                status: status[0],
                errors: errors.array(),
                data: matchedData(req),
            })
        }
        
        const { status } = matchedData(req);
        await db.updateStatus(id, status);
        res.redirect('/status');
    }
]

exports.statusDeletePost = async (req, res) => {
    const { id } = req.params;
    const count = await db.countBikesByStatusId(id);

    if (count[0].count > 0) {
        const status = await db.getAllStatus();
        return res.render('status', {
            title: 'Status',
            errorMsg: 'Please remove all bikes from this status before performing this action'
        })
    }
    await db.deleteStatus(id);
    res.redirect('/status');
}