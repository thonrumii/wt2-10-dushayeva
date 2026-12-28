const enrollmentSchema = {
    studentId: {
        label: 'Student ID',
        type: 'string',
        required: true,
        pattern: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
        patternMessage: 'Student ID must be a UUID.',
    },
};

module.exports = { enrollmentSchema };