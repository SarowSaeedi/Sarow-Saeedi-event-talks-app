// Global State
let releaseNotes = [];
let filteredNotes = [];
let activeCategory = 'all';
let searchQuery = '';

// DOM Elements
const notesContainer = document.getElementById('notes-container');
const loader = document.getElementById('loader');
const emptyState = document.getElementById('empty-state');
const refreshBtn = document.getElementById('refresh-btn');
const refreshIcon = document.getElementById('refresh-icon');
const searchInput = document.getElementById('search-input');
const lastUpdatedText = document.getElementById('last-updated-text');
const categoryFilters = document.getElementById('category-filters');

// Stats DOM Elements
const statTotal = document.getElementById('stat-total');
const statLatestDate = document.getElementById('stat-latest-date');
const countAll = document.getElementById('count-all');
const countFeature = document.getElementById('count-feature');
const countAnnouncement = document.getElementById('count-announcement');
const countChange = document.getElementById('count-change');
const countDeprecation = document.getElementById('count-deprecation');
const countBug = document.getElementById('count-bug');

// Modal DOM Elements
const tweetModal = document.getElementById('tweet-modal');
const tweetTextarea = document.getElementById('tweet-textarea');
const charCounter = document.getElementById('char-counter');
const modalLinkPreview = document.getElementById('modal-link-preview');
const shareTweetBtn = document.getElementById('share-tweet-btn');
const cancelTweetBtn = document.getElementById('cancel-tweet-btn');
const closeModalBtn = document.getElementById('close-modal-btn');

// Toast DOM Element
const toast = document.getElementById('toast');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    fetchReleaseNotes();
    setupEventListeners();
});

// Event Listeners Setup
function setupEventListeners() {
    refreshBtn.addEventListener('click', fetchReleaseNotes);
    
    // Search input handler (live filtering)
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase().trim();
        filterAndRenderNotes();
    });

    // Category click handlers
    categoryFilters.querySelectorAll('.filter-item').forEach(item => {
        item.addEventListener('click', () => {
            categoryFilters.querySelectorAll('.filter-item').forEach(el => el.classList.remove('active'));
            item.classList.add('active');
            activeCategory = item.dataset.category;
            filterAndRenderNotes();
        });
    });

    // Tweet Modal event listeners
    closeModalBtn.addEventListener('click', hideTweetModal);
    cancelTweetBtn.addEventListener('click', hideTweetModal);
    
    tweetTextarea.addEventListener('input', () => {
        const length = tweetTextarea.value.length;
        charCounter.textContent = `${length} / 280`;
        
        // Color counter based on limits
        if (length > 280) {
            charCounter.parentElement.className = 'character-count-row danger';
            shareTweetBtn.disabled = true;
        } else if (length > 250) {
            charCounter.parentElement.className = 'character-count-row warning';
            shareTweetBtn.disabled = false;
        } else {
            charCounter.parentElement.className = 'character-count-row';
            shareTweetBtn.disabled = false;
        }
    });
}

// Fetch data from Flask API
async function fetchReleaseNotes() {
    try {
        setLoading(true);
        const response = await fetch('/api/releases');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        
        if (data.error) {
            throw new Error(data.error);
        }

        releaseNotes = data.entries || [];
        
        // Update stats and badge counts
        updateStats(releaseNotes);
        
        // Render
        filterAndRenderNotes();
        
        // Update last updated timestamp
        const now = new Date();
        lastUpdatedText.textContent = `Updated Today at ${now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
        showToast('Successfully fetched latest release notes', 'success');
    } catch (error) {
        console.error('Error fetching release notes:', error);
        showToast(`Failed to update release notes: ${error.message}`, 'error');
        lastUpdatedText.textContent = 'Failed to update';
        if (releaseNotes.length === 0) {
            notesContainer.innerHTML = '';
            emptyState.classList.remove('hidden');
        }
    } finally {
        setLoading(false);
    }
}

// Set Loading UI State
function setLoading(isLoading) {
    if (isLoading) {
        loader.classList.remove('hidden');
        emptyState.classList.add('hidden');
        notesContainer.classList.add('hidden');
        refreshBtn.disabled = true;
        refreshIcon.classList.add('spinning');
    } else {
        loader.classList.add('hidden');
        refreshBtn.disabled = false;
        refreshIcon.classList.remove('spinning');
    }
}

// Calculate counts and date statistics
function updateStats(notes) {
    statTotal.textContent = notes.length;
    countAll.textContent = notes.length;
    
    // Reset category counts
    let features = 0;
    let announcements = 0;
    let changes = 0;
    let deprecations = 0;
    let bugs = 0;
    
    notes.forEach(note => {
        const cat = note.category.toLowerCase();
        if (cat.includes('feature')) features++;
        else if (cat.includes('announc')) announcements++;
        else if (cat.includes('change')) changes++;
        else if (cat.includes('deprecat')) deprecations++;
        else if (cat.includes('bug') || cat.includes('fix')) bugs++;
    });

    countFeature.textContent = features;
    countAnnouncement.textContent = announcements;
    countChange.textContent = changes;
    countDeprecation.textContent = deprecations;
    countBug.textContent = bugs;

    if (notes.length > 0) {
        // Find latest date
        statLatestDate.textContent = notes[0].date;
    } else {
        statLatestDate.textContent = '-';
    }
}

// Filter and Render
function filterAndRenderNotes() {
    filteredNotes = releaseNotes.filter(note => {
        // Filter by category
        const cat = note.category.toLowerCase();
        let matchesCategory = true;
        if (activeCategory !== 'all') {
            if (activeCategory === 'feature') matchesCategory = cat.includes('feature');
            else if (activeCategory === 'announcement') matchesCategory = cat.includes('announc');
            else if (activeCategory === 'change') matchesCategory = cat.includes('change');
            else if (activeCategory === 'deprecation') matchesCategory = cat.includes('deprecat');
            else if (activeCategory === 'bug fix') matchesCategory = cat.includes('bug') || cat.includes('fix');
        }

        // Filter by search text
        let matchesSearch = true;
        if (searchQuery) {
            const textContent = (note.title + ' ' + note.category + ' ' + note.content).toLowerCase();
            matchesSearch = textContent.includes(searchQuery);
        }

        return matchesCategory && matchesSearch;
    });

    renderNotesList(filteredNotes);
}

// Render filtered notes array to grid
function renderNotesList(notes) {
    notesContainer.innerHTML = '';
    
    if (notes.length === 0) {
        notesContainer.classList.add('hidden');
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');
    notesContainer.classList.remove('hidden');

    notes.forEach(note => {
        const card = document.createElement('article');
        card.className = 'note-card';
        
        // Map category type to clean classes & accent colors
        const catLower = note.category.toLowerCase();
        let catClass = 'general';
        let accentColor = 'var(--color-general)';
        
        if (catLower.includes('feature')) {
            catClass = 'feature';
            accentColor = 'var(--color-feature)';
        } else if (catLower.includes('announc')) {
            catClass = 'announcement';
            accentColor = 'var(--color-announcement)';
        } else if (catLower.includes('change')) {
            catClass = 'change';
            accentColor = 'var(--color-change)';
        } else if (catLower.includes('deprecat')) {
            catClass = 'deprecation';
            accentColor = 'var(--color-deprecation)';
        } else if (catLower.includes('bug') || catLower.includes('fix')) {
            catClass = 'bug';
            accentColor = 'var(--color-bug)';
        }

        card.style.setProperty('--card-accent', accentColor);

        // Escape helper for plain text tweets
        const plainTextBody = extractTextFromHtml(note.content).substring(0, 160) + '...';

        card.innerHTML = `
            <div class="card-header">
                <div class="card-meta">
                    <span class="category-badge ${catClass}">${note.category}</span>
                    <span class="note-date">
                        <i class="fa-regular fa-calendar"></i>
                        <span>${note.date}</span>
                    </span>
                </div>
            </div>
            <div class="card-body">
                ${note.content}
            </div>
            <div class="card-actions">
                <button class="btn-icon-tweet" onclick="openTweetComposer('${note.category}', '${note.date}', \`${plainTextBody.replace(/`/g, '\\`').replace(/\$/g, '\\$')}\`, '${note.link || 'https://cloud.google.com/bigquery/docs/release-notes'}')">
                    <i class="fa-brands fa-x-twitter"></i>
                    <span>Tweet Update</span>
                </button>
                <a href="${note.link || 'https://cloud.google.com/bigquery/docs/release-notes'}" target="_blank" class="btn-icon-link">
                    <i class="fa-solid fa-arrow-up-right-from-square"></i>
                    <span>Source Docs</span>
                </a>
            </div>
        `;
        notesContainer.appendChild(card);
    });
}

// Convert HTML to simple text for social sharing
function extractTextFromHtml(html) {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    // Remove link texts URLs sometimes to keep clean
    return tempDiv.textContent || tempDiv.innerText || '';
}

// Open Tweet Modal with prefilled text
function openTweetComposer(category, date, summary, link) {
    tweetModal.classList.remove('hidden');
    
    // Draft a high-quality pre-filled tweet
    const cleanSummary = summary.replace(/\s+/g, ' ').trim();
    const hashTags = '#GCP #BigQuery #CloudComputing';
    const draftText = `📢 [${category}] BigQuery Update (${date}):\n"${cleanSummary}"\n\nRead more:`;
    
    tweetTextarea.value = draftText;
    modalLinkPreview.href = link;
    modalLinkPreview.textContent = link;
    
    // Trigger input to update character count
    tweetTextarea.dispatchEvent(new Event('input'));
    
    // Clear and assign submit event
    shareTweetBtn.onclick = () => {
        const tweetContent = tweetTextarea.value;
        const twitterIntentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetContent)}&url=${encodeURIComponent(link)}`;
        
        window.open(twitterIntentUrl, '_blank');
        hideTweetModal();
        showToast('Opened sharing window in a new tab!', 'success');
    };
}

function hideTweetModal() {
    tweetModal.classList.add('hidden');
}

// Toast Feedback System
let toastTimeout;
function showToast(message, type = 'success') {
    clearTimeout(toastTimeout);
    
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    
    // Add appropriate icon prefix
    const icon = type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation';
    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
    
    toastTimeout = setTimeout(() => {
        toast.className = 'toast hidden';
    }, 4000);
}
