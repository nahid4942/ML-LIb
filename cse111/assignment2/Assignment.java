package assignment2;


public class Assignment {
    public int tasks = 0; // Number of tasks (default: 0)
    public String difficulty = null; // Difficulty level (default: null)
    public boolean submission = false; // Submission required (default: false)

    // Method to print assignment details
    public void printDetails() {
        System.out.println("Number of tasks: " + tasks);
        System.out.println("Difficulty level: " + difficulty);
        System.out.println("Submission required: " + submission);
    }

    // Method to make the assignment optional
    public String makeOptional() {
        if (submission) {
            submission = false; // Set submission to false
            return "Assignment will not require submission";
        } else {
            return "Submission is already not required";
        }
    }
}