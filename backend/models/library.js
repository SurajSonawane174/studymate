const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// --- 1. Define Base Options ---
// This tells Mongoose that we're going to use the 'material' field
// to decide which specific schema to use.
const baseOptions = {
    discriminatorKey: 'material', // The field to look at
    collection: 'library_materials',      // The name of the collection in MongoDB
};

// --- 2. Create the Base Schema ---
// This contains all the fields that are COMMON to books, notes, AND papers.
const baseLibrarySchema = new Schema({
    title: {
        type: String,
        required: true
    },
    link: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    subject: {
        type: String,
        required: true
    },
    shortname: {
        type: String,
        required: true
    },
    branch: {
        type: String,
        required: true,
        enum: ['CSE', 'ECE', 'ME', 'CE', 'EE', 'IT']
    },
    sem: {
        type: String,
        required: true,
    },
    academicYear: {
        type: String,
        required: true,
    },
    // We rename 'year' to 'studentYear' for clarity, as papers will have their own 'paperYear'
    studentYear: {
        type: String,
        required: true,
    },
    uploadedBy: {
        type: String,
        default: "Anonymous",
    },
}, baseOptions); // Apply the base options here

// Create the base model. All documents will be saved to the 'library_materials' collection.
const Library = mongoose.model('Library', baseLibrarySchema);


// --- 3. Create the Specific Schema for 'papers' ---
// This schema contains ONLY the fields that are unique to papers.
// These fields will be ADDED to the base schema fields.
const paperSchema = new Schema({
    paperType: {
        type: String,
        required: true,
        enum: ['question_paper', 'solution_paper', 'research_paper']
    },
    examType: {
        type: String,
        required: function() { return this.paperType === 'question_paper' || this.paperType === 'solution_paper'; }, // Only required for exam papers
        enum: ['mid_term', 'end_semester', 'quiz', 'sessional']
    },
    university: {
        type: String,
        required: false // Optional, but good to have
    },
    // This is the year the paper was from (e.g., the 2023 exam), not the student's academic year
    paperYear: {
        type: Number,
        required: true
    },
    totalMarks: {
        type: Number,
        required: false
    }
});

// --- 4. Apply the Discriminators ---
// Now, we tell the main 'Library' model about our special cases.

// If `material` is 'papers', use the paperSchema.
const Paper = Library.discriminator('papers', paperSchema);

// If `material` is 'book' or 'notes', they just use the base schema for now.
// This makes the model consistent and allows you to add specific fields for them later.
const Book = Library.discriminator('book', new Schema({}));
const Notes = Library.discriminator('notes', new Schema({}));


// --- 5. Export the Models ---
// You can export the base model or the specific models.
// Exporting the specific ones is often clearer.
module.exports = { Library, Paper, Book, Notes };