export class DemoDataSource {
    constructor() {
        this.signedUp = false;
        this.courses = [
            {
                auther: "Demo Author",
                name: "Demo Course",
                amount: 4,
                content: "A blockchain is a chain of records. Each block holds data, its own hash and the hash of the block before it. If someone changes one block, the chain no longer matches, so changes are easy to notice.",
                summary: "What is inside a block?",
                title: "Blockchain Basics"
            },
            {
                auther: "Demo Author 1",
                name: "Demo Course 1",
                amount: 3,
                content: "A smart contract is a program stored on a blockchain. StudyChain uses one to list courses, take payments and remember who bought each course.",
                summary: "How does StudyChain remember who bought a course?",
                title: "Smart Contracts"
            }
        ];
        this.currentIndex = 2;
        this.courseIndex = {
            "Demo Author_Demo Course": 0,
            "Demo Author 1_Demo Course 1": 1,
        }
        this.boughtCourses = [];
        this.createdCourses = [];
    }

    // The demo account is fully simulated. It needs no MetaMask and never touches a real wallet.
    async connect() {
        return true;
    }

    async checkIfSignedUp(userName, setSignedUp) {
        setSignedUp(this.signedUp);
    }

    async signUp(userName, setResult) {
        this.signedUp = true;
        setResult("Registered!");
    }

    async getCourses(setCourses, setLoading) {
        setCourses(this.boughtCourses);
        setLoading(false);
    }

    async getCreatedCourses(setCourses, setLoading) {
        setCourses(this.createdCourses);
        setLoading(false);
    }

    async getAllCourses(setCourses, setLoading) {
        setCourses(this.courses);
        setLoading(false);
    }

    async buyCourse(course, setLoading) {
        setLoading(true);
        const bought = this.courses[this.courseIndex[`${course.auther}_${course.name}`]];
        if (!this.boughtCourses.includes(bought)) this.boughtCourses.push(bought);
        setLoading(false);
    }

    async getCourse(setCourseInfo, setLoading, course) {
        setCourseInfo(this.courses[this.courseIndex[`${course.auther}_${course.name}`]]);
        setLoading(false);
    }

    async createCourse(userName, courseData) {
        const course = {
            auther: userName,
            name: courseData.courseName,
            amount: courseData.cost,
            content: courseData.content, 
            summary: courseData.summary,
            title: courseData.title,
        }

        this.createdCourses.push(course);
        this.courses.push(course);
        this.courseIndex = {
            ...this.courseIndex,
            [`${userName}_${courseData.courseName}`]: this.currentIndex,
        }

        this.currentIndex += 1;
    }

    getAllAccounts() {
        return ["0xDemo…A101", "0xDemo…B202"];
    }

    validate() {
        return true;
    }
}