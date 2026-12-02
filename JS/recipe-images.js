/* recipe-images.js - Shared helper: one image for every course.
   A recipe does not store an image. Its image depends on its course,
   so all the recipes of the same course show the same image.
   Load it with a <script> tag before the page script that uses it. */

function imageForCourse(course) {
  if (course === 'Appetizer') return 'images/recipes/Appetizer.png';
  if (course === 'Main Course') return 'images/recipes/Main Course.png';
  return 'images/recipes/Dessert.png'; // Dessert
}
