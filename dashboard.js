const API_URL = 'https://api.escuelajs.co/api/v1/products';
let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
let itemsPerPage = 10;
let currentSort = { field: null, direction: 'asc' };

async function loadProducts() {
    const loading = document.getElementById('loading');
    const error = document.getElementById('error');
    const tableContainer = document.getElementById('tableContainer');
    const productTable = document.getElementById('productTable');

    // Show loading, hide error and table
    loading.classList.remove('d-none');
    error.classList.add('d-none');
    tableContainer.classList.add('d-none');

    try {
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const products = await response.json();
        allProducts = products;
        filteredProducts = products;
        
        // Setup search functionality
        setupSearch();
        
        // Setup pagination
        setupPagination();
        
        // Display all products initially
        displayProducts();
        

        
        // Hide loading, show table
        loading.classList.add('d-none');
        tableContainer.classList.remove('d-none');
        
    } catch (err) {
        console.error('Error loading products:', err);
        loading.classList.add('d-none');
        error.classList.remove('d-none');
        error.textContent = `Error loading products: ${err.message}`;
    }
}

function displayProducts() {
    const productTable = document.getElementById('productTable');
    const searchResult = document.getElementById('searchResult');
    
    // Clear existing table data
    productTable.innerHTML = '';
    
    // Calculate pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedProducts = filteredProducts.slice(startIndex, endIndex);
    
    // Update search result count
    if (allProducts.length > 0) {
        const showing = `Showing ${startIndex + 1}-${Math.min(endIndex, filteredProducts.length)} of ${filteredProducts.length} products`;
        searchResult.textContent = showing;
    }
    
    // Populate table with products
    paginatedProducts.forEach(product => {
        const row = document.createElement('tr');
        row.className = 'product-row';
        row.style.cursor = 'pointer';
        
        // Add click event to open modal
        row.onclick = () => openProductModal(product);
        
        row.innerHTML = `
            <td>${product.id}</td>
            <td>
                <strong>${product.title}</strong>
                <br>
                <small class="text-muted">${product.description ? product.description.substring(0, 50) + '...' : 'No description'}</small>
            </td>
            <td><span class="price-tag">$${product.price}</span></td>
            <td>
                <span class="category-badge">
                    ${product.category ? product.category.name : 'N/A'}
                </span>
            </td>
            <td>
                ${product.images && product.images.length > 0 
                    ? `<img src="${product.images[0]}" alt="${product.title}" class="product-img">` 
                    : '<span class="text-muted">No image</span>'}
            </td>
        `;
        
        productTable.appendChild(row);
    });
    
    // Update pagination controls
    updatePagination();
}

function setupSearch() {
    const searchInput = document.getElementById('searchInput');
    
    // Remove old event listener if exists
    searchInput.removeEventListener('input', handleSearch);
    
    // Add new event listener
    searchInput.addEventListener('input', handleSearch);
}

function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase().trim();
    
    // Filter products by title
    filteredProducts = allProducts.filter(product => 
        product.title.toLowerCase().includes(searchTerm)
    );
    
    // Reset to first page
    currentPage = 1;
    
    // Display filtered products
    displayProducts();
}

function setupPagination() {
    const pageSizeSelect = document.getElementById('pageSize');
    
    pageSizeSelect.addEventListener('change', (e) => {
        itemsPerPage = parseInt(e.target.value);
        currentPage = 1;
        displayProducts();
    });
}

function updatePagination() {
    const paginationElement = document.getElementById('pagination');
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    
    // Clear existing pagination
    paginationElement.innerHTML = '';
    
    if (totalPages <= 1) return;
    
    // Previous button
    const prevLi = document.createElement('li');
    prevLi.className = `page-item ${currentPage === 1 ? 'disabled' : ''}`;
    prevLi.innerHTML = `<a class="page-link" href="#" onclick="changePage(${currentPage - 1}); return false;">Previous</a>`;
    paginationElement.appendChild(prevLi);
    
    // Page numbers
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage < maxVisiblePages - 1) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    // First page
    if (startPage > 1) {
        const firstLi = document.createElement('li');
        firstLi.className = 'page-item';
        firstLi.innerHTML = `<a class="page-link" href="#" onclick="changePage(1); return false;">1</a>`;
        paginationElement.appendChild(firstLi);
        
        if (startPage > 2) {
            const dotsLi = document.createElement('li');
            dotsLi.className = 'page-item disabled';
            dotsLi.innerHTML = `<span class="page-link">...</span>`;
            paginationElement.appendChild(dotsLi);
        }
    }
    
    // Visible pages
    for (let i = startPage; i <= endPage; i++) {
        const li = document.createElement('li');
        li.className = `page-item ${i === currentPage ? 'active' : ''}`;
        li.innerHTML = `<a class="page-link" href="#" onclick="changePage(${i}); return false;">${i}</a>`;
        paginationElement.appendChild(li);
    }
    
    // Last page
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            const dotsLi = document.createElement('li');
            dotsLi.className = 'page-item disabled';
            dotsLi.innerHTML = `<span class="page-link">...</span>`;
            paginationElement.appendChild(dotsLi);
        }
        
        const lastLi = document.createElement('li');
        lastLi.className = 'page-item';
        lastLi.innerHTML = `<a class="page-link" href="#" onclick="changePage(${totalPages}); return false;">${totalPages}</a>`;
        paginationElement.appendChild(lastLi);
    }
    
    // Next button
    const nextLi = document.createElement('li');
    nextLi.className = `page-item ${currentPage === totalPages ? 'disabled' : ''}`;
    nextLi.innerHTML = `<a class="page-link" href="#" onclick="changePage(${currentPage + 1}); return false;">Next</a>`;
    paginationElement.appendChild(nextLi);
}

function changePage(page) {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    
    if (page < 1 || page > totalPages) return;
    
    currentPage = page;
    displayProducts();
}

function sortBy(field) {
    // Toggle sort direction if clicking same field
    if (currentSort.field === field) {
        currentSort.direction = currentSort.direction === 'asc' ? 'desc' : 'asc';
    } else {
        currentSort.field = field;
        currentSort.direction = 'asc';
    }
    
    // Update sort icons
    updateSortIcons();
    
    // Sort the filtered products
    filteredProducts.sort((a, b) => {
        let aValue = a[field];
        let bValue = b[field];
        
        // Convert to lowercase for title comparison
        if (field === 'title') {
            aValue = aValue.toLowerCase();
            bValue = bValue.toLowerCase();
        }
        
        if (currentSort.direction === 'asc') {
            return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
        } else {
            return aValue < bValue ? 1 : aValue > bValue ? -1 : 0;
        }
    });
    
    // Reset to first page and display
    currentPage = 1;
    displayProducts();
}

function updateSortIcons() {
    // Reset all icons
    document.getElementById('sortTitle').className = 'sort-icon';
    document.getElementById('sortTitle').textContent = '↕';
    document.getElementById('sortPrice').className = 'sort-icon';
    document.getElementById('sortPrice').textContent = '↕';
    
    // Set active icon
    if (currentSort.field) {
        const iconId = 'sort' + currentSort.field.charAt(0).toUpperCase() + currentSort.field.slice(1);
        const icon = document.getElementById(iconId);
        icon.className = 'sort-icon active';
        icon.textContent = currentSort.direction === 'asc' ? '↑' : '↓';
    }
}

function exportToCSV() {
    if (filteredProducts.length === 0) {
        alert('No data to export');
        return;
    }
    
    // CSV headers
    const headers = ['ID', 'Title', 'Price', 'Category', 'Description', 'Image URL'];
    
    // Convert products to CSV rows
    const csvRows = [];
    csvRows.push(headers.join(','));
    
    filteredProducts.forEach(product => {
        const row = [
            product.id,
            `"${product.title.replace(/"/g, '""')}"`, // Escape quotes in title
            product.price,
            `"${product.category ? product.category.name : 'N/A'}"`,
            `"${product.description ? product.description.replace(/"/g, '""') : 'No description'}"`, // Escape quotes
            product.images && product.images.length > 0 ? product.images[0] : ''
        ];
        csvRows.push(row.join(','));
    });
    
    // Create CSV content
    const csvContent = csvRows.join('\n');
    
    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    // Generate filename with timestamp
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `products_export_${timestamp}.csv`;
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

let currentProduct = null;
let productModal = null;
let createModal = null;

function openCreateModal() {
    // Reset form
    document.getElementById('createForm').reset();
    
    // Show modal
    if (!createModal) {
        createModal = new bootstrap.Modal(document.getElementById('createModal'));
    }
    createModal.show();
}

async function createProduct() {
    const title = document.getElementById('createTitle').value.trim();
    const price = parseFloat(document.getElementById('createPrice').value);
    const description = document.getElementById('createDescription').value.trim();
    const categoryId = parseInt(document.getElementById('createCategory').value);
    const imageUrl = document.getElementById('createImages').value.trim();
    
    // Validation
    if (!title || !price || !categoryId || !imageUrl) {
        alert('Please fill in all required fields');
        return;
    }
    
    // Show spinner
    const spinner = document.getElementById('createSpinner');
    spinner.classList.remove('d-none');
    
    try {
        // Note: This fake API doesn't allow real creation (returns 400 error)
        // So we'll create the product locally only (simulated creation)
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Create new product object
        const categoryNames = {
            1: 'Clothes',
            2: 'Electronics', 
            3: 'Furniture',
            4: 'Shoes',
            5: 'Others'
        };
        
        const newProduct = {
            id: Date.now(), // Use timestamp as temporary ID
            title: title,
            price: price,
            description: description || 'A new product',
            slug: title.toLowerCase().replace(/\s+/g, '-'),
            category: {
                id: categoryId,
                name: categoryNames[categoryId],
                image: 'https://placehold.co/600x400',
                slug: categoryNames[categoryId].toLowerCase()
            },
            images: [imageUrl],
            creationAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        // Add to local arrays
        allProducts.unshift(newProduct);
        filteredProducts.unshift(newProduct);
        
        // Reset to first page and refresh display
        currentPage = 1;
        displayProducts();
        
        // Close modal
        createModal.hide();
        
        alert('Product created successfully!\n(Note: Changes are only saved locally in browser)');
        
    } catch (err) {
        console.error('Error creating product:', err);
        alert(`Error creating product: ${err.message}`);
    } finally {
        spinner.classList.add('d-none');
    }
}

function openProductModal(product) {
    currentProduct = product;
    
    // Populate modal with product data
    document.getElementById('modalId').textContent = product.id;
    document.getElementById('modalTitle').textContent = product.title;
    document.getElementById('modalSlug').textContent = product.slug || '';
    document.getElementById('modalPrice').textContent = `$${product.price}`;
    document.getElementById('modalCategory').textContent = product.category ? product.category.name : 'N/A';
    document.getElementById('modalDescription').textContent = product.description || 'No description available';
    
    // Set main image
    if (product.images && product.images.length > 0) {
        document.getElementById('modalMainImage').src = product.images[0];
        
        // Create image gallery
        const gallery = document.getElementById('imageGallery');
        gallery.innerHTML = '';
        product.images.forEach((img, index) => {
            const imgEl = document.createElement('img');
            imgEl.src = img;
            imgEl.className = index === 0 ? 'active' : '';
            imgEl.onclick = () => {
                document.getElementById('modalMainImage').src = img;
                gallery.querySelectorAll('img').forEach(i => i.classList.remove('active'));
                imgEl.classList.add('active');
            };
            gallery.appendChild(imgEl);
        });
    } else {
        document.getElementById('modalMainImage').src = 'https://placehold.co/600x400?text=No+Image';
        document.getElementById('imageGallery').innerHTML = '';
    }
    
    // Show modal
    if (!productModal) {
        productModal = new bootstrap.Modal(document.getElementById('productModal'));
    }
    productModal.show();
}

function toggleEditMode() {
    const viewMode = document.getElementById('viewMode');
    const editMode = document.getElementById('editMode');
    const viewButtons = document.getElementById('viewModeButtons');
    const editButtons = document.getElementById('editModeButtons');
    
    if (viewMode.classList.contains('d-none')) {
        // Switch to view mode
        viewMode.classList.remove('d-none');
        editMode.classList.add('d-none');
        viewButtons.classList.remove('d-none');
        editButtons.classList.add('d-none');
    } else {
        // Switch to edit mode
        viewMode.classList.add('d-none');
        editMode.classList.remove('d-none');
        viewButtons.classList.add('d-none');
        editButtons.classList.remove('d-none');
        
        // Populate edit form
        document.getElementById('editId').value = currentProduct.id;
        document.getElementById('editTitle').value = currentProduct.title;
        document.getElementById('editPrice').value = currentProduct.price;
        document.getElementById('editDescription').value = currentProduct.description || '';
    }
}

async function saveProduct() {
    const id = document.getElementById('editId').value;
    const title = document.getElementById('editTitle').value;
    const price = parseFloat(document.getElementById('editPrice').value);
    const description = document.getElementById('editDescription').value;
    
    if (!title || !price) {
        alert('Please fill in all required fields');
        return;
    }
    
    // Show spinner
    const spinner = document.getElementById('saveSpinner');
    spinner.classList.remove('d-none');
    
    try {
        // Note: This fake API doesn't allow real updates (returns 400 error)
        // So we'll update the local data only (simulated update)
        
        const updatedData = {
            title: title,
            price: price,
            description: description
        };
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Update product in local arrays
        const updateInArray = (arr) => {
            const index = arr.findIndex(p => p.id === parseInt(id));
            if (index !== -1) {
                arr[index] = { ...arr[index], ...updatedData };
            }
        };
        
        updateInArray(allProducts);
        updateInArray(filteredProducts);
        
        // Update current product
        currentProduct = { ...currentProduct, ...updatedData };
        
        // Refresh display
        displayProducts();
        
        // Update modal view
        document.getElementById('modalTitle').textContent = title;
        document.getElementById('modalPrice').textContent = `$${price}`;
        document.getElementById('modalDescription').textContent = description || 'No description available';
        
        // Switch back to view mode
        toggleEditMode();
        
        alert('Product updated successfully!\n(Note: Changes are only saved locally in browser)');
        
    } catch (err) {
        console.error('Error updating product:', err);
        alert(`Error updating product: ${err.message}`);
    } finally {
        spinner.classList.add('d-none');
    }
}

// Load products when page loads
document.addEventListener('DOMContentLoaded', loadProducts);
