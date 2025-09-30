// Array for the updating of content dynamically
const movieDataArray = [
  {
    title: 'Squid Game',
    year: '2021',
    genre: 'Drama, Action',
    rating: '8.0/10',
    Image: './image/1.png',
    season: '2 Seasons',
    description:
      'Hundreds of cash-strapped players accept a strange invitation to compete in children games. A tempting prize awaits, but with deadly high stakes.',
  },
  {
    title: 'One Piece',
    year: '1999',
    genre: 'Action, Adventure',
    rating: '8.8/10',
    Image: './image/2.png',
    season: '21 Seasons',
    description:
      'Rubber-bodied dreamer Monkey D. Luffy gathers an eclectic pirate crew and braves the perilous Grand Line, battling tyrants and monsters to claim the legendary "One Piece" and become King of the Pirates.',
  },
  {
    title: 'Game Of Thrones',
    year: '2011',
    genre: 'Drama, Action',
    rating: '9.2/10',
    Image: './image/3.jpg',
    season: '8 Seasons',
    description:
      'Nine noble families fight for control over the lands of Westeros, while an ancient enemy returns after being dormant for millennia.',
  },
  {
    title: 'Demon Slayer',
    year: '2019',
    genre: 'anime, Action',
    rating: '9.0/10',
    Image: './image/4.png',
    season: '4 Seasons',
    description:
      ' A family is attacked by demons and only two members survive - Tanjiro and his sister Nezuko, who is turning into a demon slowly. Tanjiro sets out to become a demon slayer to avenge his family and cure his sister.',
  },
  {
    title: 'House Of Dragon',
    year: '2022',
    genre: 'Fantasy, Action',
    rating: '9.2/10',
    Image: './image/5.png',
    season: '4 Seasons',
    description:
      'An internal succession war within House Targaryen at the height of its power, 172 years before the birth of Daenerys Targaryen.',
  },
  {
    title: 'Jujutsu Kaisen',
    year: '2021',
    genre: 'anime, Action',
    rating: '8.5/10',
    Image: './image/6.png',
    season: '2 Seasons',
    description:
      'A boy swallows a cursed talisman - the finger of a demon - and becomes cursed himself. He enters a shaman school to be able to locate the other body parts of the demon and thus exorcise himself.',
  },
];

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function () {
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

  const thumbnailItemDom = thumbnailBorderDom.querySelectorAll('.item');
  const timerDom = carousel.querySelector('.time');

  // Only proceed if we have thumbnails
  if (thumbnailItemDom.length > 0) {
    thumbnailBorderDom.appendChild(thumbnailItemDom[0]);
  }

  let runTime = 2000;
  let runTimeOut;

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

  // Dynamic updating of movie data
  function updateCarouselContent() {
    // Gets all carousel items
    const listItems = document.querySelectorAll('.carousel .list .item');
    // Gets all thumbnail items
    const thumbnailItems = document.querySelectorAll(
      '.carousel .thumbnails .item'
    );

    // Check if we have items to update
    if (listItems.length === 0) {
      console.error('No list items found to update');
      return;
    }

    if (thumbnailItems.length === 0) {
      console.error('No thumbnail items found to update');
      return;
    }

    // Loops through the data
    movieDataArray.forEach((movie, index) => {
      if (index >= listItems.length) return; // Doesn't go past our items

      // Update main list
      const listItem = listItems[index];
      const listImg = listItem.querySelector('img');
      const listTitle = listItem.querySelector('.content h1');
      const listDescription = listItem.querySelector('.content h4');

      // Check if elements exist before updating
      if (listImg) listImg.src = movie.Image;
      if (listTitle) listTitle.textContent = movie.title;
      if (listDescription) listDescription.textContent = movie.description;

      // Update details
      const detailsSpans = listItem.querySelectorAll('.details');
      if (detailsSpans.length >= 4) {
        detailsSpans[0].textContent = movie.year; // Movie year
        detailsSpans[1].textContent = movie.genre; // Movie genre
        detailsSpans[2].textContent = movie.rating; // Movie rating
        detailsSpans[3].textContent = movie.season; // Movie seasons
      }

      // Update thumbnail (only if thumbnail exists at this index)
      if (index < thumbnailItems.length) {
        const thumbnailItem = thumbnailItems[index];
        const thumbImg = thumbnailItem.querySelector('img');
        const thumbTitle = thumbnailItem.querySelector('.title');

        if (thumbImg) thumbImg.src = movie.Image;
        if (thumbTitle) thumbTitle.textContent = movie.title;
      }
    });
  }

  // Call the update function
  updateCarouselContent();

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
