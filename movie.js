// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', async function () {
  const loader = document.getElementById('loader');
  if (loader) loader.classList.add('active'); // Show loader

  // --- GLOBAL STATE ---
  let allMovies = []; // This will hold all movies fetched from the JSON file

  // --- FETCH MOVIE DATA ---
  try {
    const response = await fetch('movies.json');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    allMovies = await response.json();
  } catch (error) {
    console.error('Could not fetch movie data:', error);
    // Optionally, display an error message to the user on the page
    return; // Stop execution if data fails to load
  } finally {
    if (loader) loader.classList.remove('active'); // Hide loader
  }

  const listDom = document.querySelector('.carousel .list');
  const thumbnailsDom = document.querySelector('.carousel .thumbnails');
  const searchInput = document.getElementById('search-input');
  const homeLink = document.getElementById('home-link');
  const animesLink = document.getElementById('animes-link');
  const seriesLink = document.getElementById('series-link');

  // --- REUSABLE RENDER FUNCTION ---
  function renderCarousel(movieList) {
    // Clear existing items
    listDom.innerHTML = '';
    thumbnailsDom.innerHTML = '';

    if (movieList.length === 0) {
        listDom.innerHTML = '<div class="empty-state"><h1>No movies found.</h1><p>Try clearing your search.</p></div>';
        resetCarouselState();
        return;
    }

    movieList.forEach((movie) => {
      // Create main list item
      const listItem = document.createElement('div');
      listItem.className = 'item';
      listItem.innerHTML = `
        <img src="${movie.image}" alt="Poster for ${movie.title}">
        <div class="content">
            <h1>${movie.title}</h1>
            <div class="details">
                <p>${movie.year}</p>
                <p>${movie.genre}</p>
                <p>${movie.rating}</p>
                <p>${movie.season}</p>
            </div>
            <h4>${movie.description}</h4>
            <div class="buttons">
                <button class="download-btn">Download</button>
                <button class="trailer-btn">Watch Trailer</button>
                <a href="${movie.externalUrl}" target="_blank" class="more-info-btn">More Info</a>
            </div>
            <div class="vidbox">
                <!-- Video source can also be dynamic if added to movieDataArray -->
                <video src="video/squid game.mp4" controls type="video/mp4"></video>
            </div>
        </div>
      `;
      listDom.appendChild(listItem);

      // Create thumbnail item
      const thumbnailItem = document.createElement('div');
      thumbnailItem.className = 'item';
      thumbnailItem.innerHTML = `
        <img src="${movie.image}" alt="Thumbnail for ${movie.title}">
        <div class="thumb-content">
            <div class="title">${movie.title}</div>
        </div>
      `;
      thumbnailsDom.appendChild(thumbnailItem);
    });

    // Add listeners to the newly created trailer buttons
    initializeTrailerButtons(movieList);
  }
  function openModal(trailerUrl) {
    if (modal && modalVideo) {
      modalVideo.src = trailerUrl;
      modal.classList.add('active');
      modalVideo.focus(); // Set initial focus on the video player
    }
  }

  function closeModal() {
    if (modal && modalVideo) {
      modal.classList.remove('active');
      modalVideo.pause(); // Stop video playback
      modalVideo.src = ''; // Clear the source
    }
  }

  function initializeTrailerButtons(movieList) {
    document.querySelectorAll('.trailer-btn').forEach((button, index) => {
      button.addEventListener('click', () => {
        const movie = movieList[index];
        if (movie) {
          if (movie.trailerType === 'external') {
            window.open(movie.trailerUrl, '_blank');
          } else {
            openModal(movie.trailerUrl);
          }
        }
      });
    });
  }

  // --- INITIALIZE PAGE ---
  renderCarousel(allMovies);

  // --- NAVIGATION LOGIC ---
  const navLinks = [homeLink, animesLink, seriesLink];
  function setActiveLink(activeLink) {
    navLinks.forEach(link => {
      if (link) {
        link.classList.toggle('active-link', link === activeLink);
      }
    });
  }

  // --- NAVIGATION LOGIC ---
  if (homeLink) {
    homeLink.addEventListener('click', (e) => {
      e.preventDefault(); // Prevent link from jumping to top of page
      renderCarousel(allMovies);
      setActiveLink(homeLink);
    });
  }
  if (animesLink) {
    animesLink.addEventListener('click', (e) => {
      e.preventDefault();
      const animeMovies = allMovies.filter(movie => movie.genre.toLowerCase().includes('anime'));
      renderCarousel(animeMovies);
      setActiveLink(animesLink);
    });
  }
  // Note: All current data items are series. This filter will show all items.
  if (seriesLink) seriesLink.addEventListener('click', (e) => { e.preventDefault(); renderCarousel(allMovies); setActiveLink(seriesLink); });
  setActiveLink(homeLink); // Set Home as active on initial load

  // --- SEARCH LOGIC ---
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const searchTerm = e.target.value.toLowerCase();
      const filteredMovies = allMovies.filter((movie) =>
        movie.title.toLowerCase().includes(searchTerm)
      );
      renderCarousel(filteredMovies);
      // After rendering, we need to reset the carousel's animation state
      setActiveLink(null); // Remove active state during search
      resetCarouselState();
    });
  }

  // --- TRAILER MODAL LOGIC ---
  const modal = document.getElementById('trailer-modal');
  const modalVideo = document.getElementById('modal-video');
  const closeModalBtn = document.getElementById('close-modal-btn');

  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); }); // Close if clicking on background
  
  // --- ACCESSIBILITY: MODAL FOCUS TRAPPING ---
  if (modal) {
    modal.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;

      // Get all focusable elements inside the modal
      const focusableElements = modal.querySelectorAll('video, button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      // If shift + tab is pressed and focus is on the first element, move focus to the last
      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement.focus();
          e.preventDefault();
        }
      } else { // If tab is pressed and focus is on the last element, move focus to the first
        if (document.activeElement === lastElement) {
          firstElement.focus();
          e.preventDefault();
        }
      }
    });
  }

  // Items for the animation
  const nextDom = document.getElementById('next');
  const prevDom = document.getElementById('prev');
  const carousel = document.getElementById('carousel');

  // Check if carousel exists before proceeding
  if (!carousel) {
    console.error('Carousel element not found');
    return;
  }

  const sliderDom = carousel.querySelector('.list');
  const thumbnailBorderDom = carousel.querySelector('.thumbnails');

  // Check if essential elements exist
  if (!sliderDom || !thumbnailBorderDom) {
    console.error('Essential carousel elements not found');
    return;
  }

  const timerDom = carousel.querySelector('.time');

  function resetCarouselState() {
    // This function resets the carousel to its initial visual state after a search
    if (thumbnailBorderDom.firstChild) {
        // Move all but the first thumbnail back to the end
        Array.from(thumbnailBorderDom.children).slice(1).forEach(node => thumbnailBorderDom.appendChild(node));
    }
    const thumbnailItemDom = thumbnailBorderDom.querySelectorAll('.item');
    if (thumbnailItemDom.length > 0) {
      thumbnailBorderDom.appendChild(thumbnailItemDom[0]);
    }
    // Ensure any animation classes are removed
    carousel.classList.remove('next', 'prev');
  }

  let runTime = 2000;
  let runTimeOut;

  resetCarouselState(); // Initial setup

  function showSlider(type) {
    const sliderItems = sliderDom.querySelectorAll('.item');
    const thumbnailItems = thumbnailBorderDom.querySelectorAll('.item');

    // Check if we have items to work with
    if (sliderItems.length === 0 || thumbnailItems.length === 0) {
      console.error('No items found in slider or thumbnails');
      return;
    }

    if (type === 'next') {
      sliderDom.appendChild(sliderItems[0]);
      thumbnailBorderDom.appendChild(thumbnailItems[0]);
      carousel.classList.add('next');
    } else {
      sliderDom.prepend(sliderItems[sliderItems.length - 1]);
      thumbnailBorderDom.prepend(thumbnailItems[thumbnailItems.length - 1]);
      carousel.classList.add('prev');
    }

    clearTimeout(runTimeOut);
    runTimeOut = setTimeout(() => {
      carousel.classList.remove('next');
      carousel.classList.remove('prev');
    }, runTime);
  }

  // Add click handlers with null checks
  if (nextDom) {
    nextDom.onclick = function () {
      showSlider('next');
    };
  } else {
    console.warn('Next button not found');
  }

  if (prevDom) {
    prevDom.onclick = function () {
      showSlider('prev');
    };
  } else {
    console.warn('Previous button not found');
  }

  // Auto-advance carousel (optional)
  let autoRunTime;
  let autoRun = 7000; // Auto advance every 7 seconds

  function startAutoRun() {
    autoRunTime = setTimeout(() => {
      showSlider('next');
      startAutoRun(); // Restart the timer
    }, autoRun);
  }

  // Uncomment the line below if you want auto-advance
  // startAutoRun();

  // Stop auto-run on mouse enter, restart on mouse leave (optional)
  carousel.addEventListener('mouseenter', () => {
    clearTimeout(autoRunTime);
  });

  carousel.addEventListener('mouseleave', () => {
    // Uncomment if using auto-advance
    // startAutoRun();
  });
});
