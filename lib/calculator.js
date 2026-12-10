const GRADE_SCALE=[
    {min:95, max:100, letter:'A', points:4.0, category:'excellent'},
    {min:90, max:94, letter:'A-', points:3.67, category:'excellent'},
    {min:85, max:89, letter:'B+', points:3.33, category:'good'},
    {min:80, max:84, letter:'B', points:3.0, category:'good'},
    {min:75, max:79, letter:'B-', points:2.67, category:'good'},
    {min:70, max:74, letter:'C+', points:2.33, category:'satisfactory'},
    {min:65, max:69, letter:'C', points:2.0, category:'satisfactory'},
    {min:60, max:64, letter:'C-', points:1.67, category:'satisfactory'},
    {min:55, max:59, letter:'D+', points:1.33, category:'passing_low'},
    {min:50, max:54, letter:'D', points:1.0, category:'passing_low'},
    {min:25, max:49, letter:'FX', points:0, category:'fail'},
    {min:0, max:24, letter:'F', points:0, category:'fail'},
];

function mapPercentageToGrade(percentage){
    const score=Math.floor(Number(percentage));
    const match=GRADE_SCALE.find((band) => score >= band.min&&score <=band.max);
    if(!match){
        throw new RangeError(`Percentage out of AITU scale range: ${percentage}`);
    } 
    return{
        letter:match.letter,
        points:match.points,
        category:match.category,
    };
}

function calculateGPA(cources){
    if(!Array.isArray(cources) || cources.length === 0){
        throw new Error('At least one course is required');
    }
    let totalCredits=0;
    let weightedPointsSum=0;

    const breakdown=cources.map((course)=> {
        const credits=Number(course.credits);
        const percentage=Number(course.percentage);
        const grade=mapPercentageToGrade(percentage);

        const qualityPoints=credits*grade.points;
        totalCredits+=credits;
        weightedPointsSum+=qualityPoints;

        return{
            credits,
            percentage,
            letter:grade.letter,
            points:grade.points,
            category:grade.category,
            qualityPoints,
        };
    });

    const rawGpa = totalCredits > 0 ? weightedPointsSum / totalCredits : 0;
    const gpa = Number(rawGpa.toFixed(2));

    let overallCategory = 'fail';
    if (gpa >= 3.5) {
        overallCategory = 'excellent';
    } else if (gpa >= 2.5) {
        overallCategory = 'good';
    } else if (gpa >= 1.67) {
        overallCategory = 'satisfactory';
    } else if (gpa >= 1.0) {
        overallCategory = 'passing_low';
    }

    return {
        cources: breakdown,
        totalCredits,
        gpa,
        rawGpa,
        category: overallCategory,
    };
}

module.exports={ mapPercentageToGrade, calculateGPA}