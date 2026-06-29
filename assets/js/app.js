const cl = console.log;

const spinner = document.getElementById('spinner');
const productContainer = document.getElementById('productContainer');
const productForm = document.getElementById('productForm');
const titleControl = document.getElementById('title');
const priceControl = document.getElementById('price');
const brandControl = document.getElementById('brand');
const ratingControl = document.getElementById('rating');
const userIdControl = document.getElementById('userId');
const thumbnailControl = document.getElementById('thumbnail');
const addProductBtn = document.getElementById('addProductBtn');
const updateProductBtn = document.getElementById('updateProductBtn');

const BASE_URL = `https://promise-crud-sneha-b21-default-rtdb.asia-southeast1.firebasedatabase.app`;
const PRODUCT_URL = `${BASE_URL}/realproducts.json`;

let productsArr = [];
let updateId = null;

function snackbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    });
}

function initTooltips() {
    $('[data-toggle="tooltip"]').tooltip({
        boundary: 'window'
    });
}

function getRatingClass(rating) {
    let num = Number(rating);
    if (num >= 4) {
        return 'badge-success';
    } else if (num >= 2 && num < 4) {
        return 'badge-warning-custom';
    } else {
        return 'badge-danger';
    }
}

async function seedAllProductsFromAPI() {
    try {
        let response = await fetch('https://dummyjson.com/products?limit=100');
        if (response.ok) {
            let data = await response.json();
            let apiProducts = data.products;
            
            let promises = apiProducts.map(product => {
                let randomUserId = (Math.floor(Math.random() * 10) + 1).toString();
                let roundedRating = Math.round(product.rating || 5).toString();
                let singleProduct = {
                    title: product.title,
                    price: product.price,
                    brand: product.brand || 'Generic',
                    rating: roundedRating,
                    userId: randomUserId,
                    thumbnail: product.thumbnail
                };

                return fetch(PRODUCT_URL, {
                    method: 'POST',
                    body: JSON.stringify(singleProduct),
                    headers: { 'Content-Type': 'application/json' }
                });
            });

            await Promise.all(promises);
            snackbar('All 100 products imported successfully!', 'success');
        }
    } catch (err) {
        cl(err);
    }
}

async function fetchProducts() {
    try {
        spinner.style.display = 'flex';
        let response = await fetch(PRODUCT_URL);
        if (response.ok) {
            let data = await response.json();
            
            if (!data || Object.keys(data).length < 20) {
                await seedAllProductsFromAPI();
                response = await fetch(PRODUCT_URL);
                data = await response.json();
            }

            productsArr = [];
            for (let key in data) {
                productsArr.push({
                    id: key,
                    ...data[key]
                });
            }
            createProductCards(productsArr.reverse());
        } else {
            snackbar('Error while fetching data', 'error');
        }
    } catch (error) {
        snackbar('Network Error!', 'error');
    } finally {
        spinner.style.display = 'none';
    }
}

function createProductCards(arr) {
    let result = '';
    arr.forEach((product, index) => {
        let rClass = getRatingClass(product.rating);
        result += `
            <div class="col-sm-6 col-md-4 col-lg-3 mb-4 product-card-wrapper" id="${product.id}">
                <div class="card product-card h-100 shadow-sm">
                    <div class="image-container">
                        <img src="${product.thumbnail}" alt="${product.title}" class="product-img">
                    </div>
                    <div class="card-body d-flex flex-column justify-content-between">
                        <div>
                            <div class="d-flex justify-content-between align-items-center mb-1">
                                <span class="text-muted brand-text truncate-text" style="max-width: 120px;">${product.brand}</span>
                                <span class="rating-badge ${rClass}"><i class="fas fa-star"></i> ${product.rating}</span>
                            </div>
                            <h5 class="card-title-custom truncate-text" data-toggle="tooltip" title="${product.title}">
                                ${product.title}
                            </h5>
                            <div class="text-secondary small mb-2">
                                <span><i class="fas fa-user"></i> User: ${product.userId}</span>
                                <span class="ml-3"><i class="fas fa-hashtag"></i> ID: ${arr.length - index}</span>
                            </div>
                        </div>
                        <div class="mt-3">
                            <div class="price-tag mb-3">$${product.price}</div>
                            <div class="row no-gutters">
                                <div class="col-6 pr-1">
                                    <button onclick="onEdit(this)" class="btn btn-outline-info btn-block btn-sm">Edit</button>
                                </div>
                                <div class="col-6 pl-1">
                                    <button onclick="onRemove(this)" class="btn btn-outline-danger btn-block btn-sm">Remove</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    productContainer.innerHTML = result;
    initTooltips();
}

async function onProductSubmit(eve) {
    eve.preventDefault();

    let PRODUCT_OBJ = {
        title: titleControl.value,
        price: Number(priceControl.value),
        brand: brandControl.value,
        rating: ratingControl.value,
        userId: userIdControl.value,
        thumbnail: thumbnailControl.value
    };

    try {
        spinner.style.display = 'flex';
        let response = await fetch(PRODUCT_URL, {
            method: 'POST',
            body: JSON.stringify(PRODUCT_OBJ),
            headers: { 'Content-Type': 'application/json' }
        });

        if (response.ok) {
            let res = await response.json();
            productForm.reset();
            
            let currentCount = productContainer.children.length + 1;
            let rClass = getRatingClass(PRODUCT_OBJ.rating);
            
            let div = document.createElement('div');
            div.className = "col-sm-6 col-md-4 col-lg-3 mb-4 product-card-wrapper";
            div.id = res.name;
            div.innerHTML = `
                <div class="card product-card h-100 shadow-sm">
                    <div class="image-container">
                        <img src="${PRODUCT_OBJ.thumbnail}" alt="${PRODUCT_OBJ.title}" class="product-img">
                    </div>
                    <div class="card-body d-flex flex-column justify-content-between">
                        <div>
                            <div class="d-flex justify-content-between align-items-center mb-1">
                                <span class="text-muted brand-text truncate-text" style="max-width: 120px;">${PRODUCT_OBJ.brand}</span>
                                <span class="rating-badge ${rClass}"><i class="fas fa-star"></i> ${PRODUCT_OBJ.rating}</span>
                            </div>
                            <h5 class="card-title-custom truncate-text" data-toggle="tooltip" title="${PRODUCT_OBJ.title}">
                                ${PRODUCT_OBJ.title}
                            </h5>
                            <div class="text-secondary small mb-2">
                                <span><i class="fas fa-user"></i> User: ${PRODUCT_OBJ.userId}</span>
                                <span class="ml-3"><i class="fas fa-hashtag"></i> ID: ${currentCount}</span>
                            </div>
                        </div>
                        <div class="mt-3">
                            <div class="price-tag mb-3">$${PRODUCT_OBJ.price}</div>
                            <div class="row no-gutters">
                                <div class="col-6 pr-1">
                                    <button onclick="onEdit(this)" class="btn btn-outline-info btn-block btn-sm">Edit</button>
                                </div>
                                <div class="col-6 pl-1">
                                    <button onclick="onRemove(this)" class="btn btn-outline-danger btn-block btn-sm">Remove</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            productContainer.insertBefore(div, productContainer.firstChild);
            initTooltips();
            snackbar(`New product added successfully!`, 'success');
        } else {
            snackbar('Failed to create product', 'error');
        }
    } catch (error) {
        snackbar('Something went wrong!', 'error');
    } finally {
        spinner.style.display = 'none';
    }
}

async function onEdit(ele) {
    updateId = ele.closest('.product-card-wrapper').id;
    let EDIT_URL = `${BASE_URL}/realproducts/${updateId}.json`;

    try {
        spinner.style.display = 'flex';
        let response = await fetch(EDIT_URL);
        if (response.ok) {
            let res = await response.json();
            titleControl.value = res.title;
            priceControl.value = res.price;
            brandControl.value = res.brand;
            ratingControl.value = res.rating.toString();
            userIdControl.value = res.userId;
            thumbnailControl.value = res.thumbnail;

            addProductBtn.classList.add('d-none');
            updateProductBtn.classList.remove('d-none');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            snackbar('Failed to fetch product details', 'error');
        }
    } catch (error) {
        snackbar('Something went wrong!', 'error');
    } finally {
        spinner.style.display = 'none';
    }
}

async function onUpdateProduct() {
    let UPDATE_OBJ = {
        title: titleControl.value,
        price: Number(priceControl.value),
        brand: brandControl.value,
        rating: ratingControl.value,
        userId: userIdControl.value,
        thumbnail: thumbnailControl.value
    };

    let UPDATE_URL = `${BASE_URL}/realproducts/${updateId}.json`;

    try {
        spinner.style.display = 'flex';
        let response = await fetch(UPDATE_URL, {
            method: 'PATCH',
            body: JSON.stringify(UPDATE_OBJ),
            headers: { 'Content-Type': 'application/json' }
        });

        if (response.ok) {
            let cardWrapper = document.getElementById(updateId);
            cardWrapper.querySelector('.product-img').setAttribute('src', UPDATE_OBJ.thumbnail);
            cardWrapper.querySelector('.brand-text').innerHTML = UPDATE_OBJ.brand;
            
            let badge = cardWrapper.querySelector('.rating-badge');
            badge.className = `rating-badge ${getRatingClass(UPDATE_OBJ.rating)}`;
            badge.innerHTML = `<i class="fas fa-star"></i> ${UPDATE_OBJ.rating}`;
            
            let titleHeading = cardWrapper.querySelector('.card-title-custom');
            $(titleHeading).tooltip('dispose');
            titleHeading.innerHTML = UPDATE_OBJ.title;
            titleHeading.setAttribute('title', UPDATE_OBJ.title);

            cardWrapper.querySelectorAll('.text-secondary span')[0].innerHTML = `<i class="fas fa-user"></i> User: ${UPDATE_OBJ.userId}`;
            cardWrapper.querySelector('.price-tag').innerHTML = `$${UPDATE_OBJ.price}`;

            initTooltips();
            productForm.reset();

            cardWrapper.scrollIntoView({ behavior: 'smooth', block: 'center' });
            cardWrapper.classList.add('highlight');
            setTimeout(() => { cardWrapper.classList.remove('highlight'); }, 2000);

            updateId = null;
            addProductBtn.classList.remove('d-none');
            updateProductBtn.classList.add('d-none');
            snackbar('Product updated successfully!', 'success');
        } else {
            snackbar('Failed to update product', 'error');
        }
    } catch (error) {
        snackbar('Something went wrong!', 'error');
    } finally {
        spinner.style.display = 'none';
    }
}

function onRemove(ele) {
    let REMOVE_ID = ele.closest('.product-card-wrapper').id;

    Swal.fire({
        title: 'Are you sure?',
        text: 'Do you want to delete this product?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Delete'
    }).then(async (result) => {
        if (result.isConfirmed) {
            let REMOVE_URL = `${BASE_URL}/realproducts/${REMOVE_ID}.json`;
            try {
                spinner.style.display = 'flex';
                let response = await fetch(REMOVE_URL, { method: 'DELETE' });
                if (response.ok) {
                    let cardWrapper = document.getElementById(REMOVE_ID);
                    $(cardWrapper.querySelector('.card-title-custom')).tooltip('dispose');
                    cardWrapper.remove();
                    snackbar('Product deleted successfully!', 'success');
                } else {
                    snackbar('Failed to delete product', 'error');
                }
            } catch (error) {
                snackbar('Something went wrong!', 'error');
            } finally {
                spinner.style.display = 'none';
            }
        }
    });
}

fetchProducts();

productForm.addEventListener('submit', onProductSubmit);
updateProductBtn.addEventListener('click', onUpdateProduct);