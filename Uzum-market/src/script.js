const swiper = new Swiper('.custom-slider-section .mySwiper', {
  slidesPerView: 1,
  spaceBetween: 0,
  loop: true,
  speed: 700,

  navigation: {
    nextEl: '.custom-slider-section .swiper-button-next',
    prevEl: '.custom-slider-section .swiper-button-prev',
  },

  pagination: {
    el: '.custom-slider-section .swiper-pagination',
    clickable: true,
  },
});