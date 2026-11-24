const pool = require('../pool');

async function getAllBikes() {
    const SQL = `
    SELECT 
        b.bike_id,
        b.model_name,
        b.model_year,
        b.color,
        brands.name AS brand,
        cat.name AS category,
        status.name AS status
    FROM bikes AS b
    JOIN brands
    ON b.brand_id = brands.brand_id
    JOIN category AS cat
    ON b.category_id = cat.category_id
    JOIN status
    ON b.status_id = status.status_id
    ORDER BY model_year DESC
    `;

    const { rows } = await pool.query(SQL);
    return rows;
}

async function getBike(id) {
    const SQL = `
    SELECT 
        *
    FROM bikes AS b
    WHERE b.bike_id = ($1)
    `;

    const { rows } = await pool.query(SQL, [id]);
    return rows;
}

async function searchBikes(search) {
    const SQL = `
        SELECT 
            b.bike_id,
            b.model_name,
            b.model_year,
            b.color,
            brands.name AS brand,
            cat.name AS category,
            status.name AS status
        FROM bikes AS b
        JOIN brands
        ON b.brand_id = brands.brand_id
        JOIN category AS cat
        ON b.category_id = cat.category_id
        JOIN status
        ON b.status_id = status.status_id
        WHERE b.model_name ILIKE ($1) OR brands.name ILIKE ($1)
        ORDER BY model_year DESC
    `;
    const { rows } = await pool.query(SQL, ['%' + search + '%']);
    return rows;
}

async function createNewBike(model_name, model_year, color, brand_id, category_id, status_id) {
    const SQL = `
        INSERT INTO bikes (model_name, model_year, color, brand_id, category_id, status_id)
        VALUES ($1, $2, $3, $4, $5, $6)
    `;
    await pool.query(SQL, [model_name, model_year, color, brand_id, category_id, status_id]
    );
}

async function updateBike(id, model_name, model_year, color, brand_id, category_id, status_id) {
    const SQL = `
        UPDATE bikes
        SET model_name = ($1),
            model_year = ($2), 
            color = ($3), 
            brand_id = ($4), 
            category_id = ($5), 
            status_id = ($6)
        WHERE bike_id = ($7)
    `;
    await pool.query(SQL, [model_name, model_year, color, brand_id, category_id, status_id, id]);
}

async function deleteBike(id) {
    await pool.query('DELETE FROM bikes WHERE bike_id = ($1)', [id]);
}

module.exports = {
    getAllBikes,
    getBike,
    searchBikes,
    createNewBike,
    updateBike,
    deleteBike
}