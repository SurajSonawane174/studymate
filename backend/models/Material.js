const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true },
        description: { type: String, trim: true, default: '' },


        course: {
            type: String,
            required: true,
            enum: ['B.Tech', 'M.Tech', 'B.Plan', 'M.Plan', 'Ph.D', 'Other']
        },
        branch: {
            type: String,
            required: true,
            enum: ['CSE', 'IT', 'EXTC', 'EEE', 'MECH', 'CIVIL', 'MANU', 'INSTRU', 'META', 'AIML', 'OTHER']
        },


        subject: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            required: true,
            enum: [
                'notes',
                'paper',
                'textbook',
                'assignment',
                'other'
            ]
        },

        fileType: {
            type: String,
            required: true,
            enum: ['pdf', 'image', 'link', 'document', 'markdown']
        },

        author: { type: String, trim: true },
        year: { type: Number },

        fileUrl: { type: String, required: true },

        uploader: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        upvotes: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
            }
        ],

        tags: [
            {
                type: String,
                trim: true,
                lowercase: true
            }
        ],

        isFlagged: { type: Boolean, default: false }
    },
    {
        timestamps: true
    }
);

// Virtual
materialSchema.virtual('upvoteCount').get(function () {
    return this.upvotes.length;
});

materialSchema.set('toJSON', { virtuals: true });
materialSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Material', materialSchema);