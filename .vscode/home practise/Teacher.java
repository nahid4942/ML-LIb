public class Teacher {

    public static final char[] Courses = null;
        public String name;
        public String in;
    
        public Teacher(String a, String b){
            this.name = a;
            this.in = b;
            System.out.println("new teacher added ");
        }
    
        public void addCourse(course c1) {
            // TODO Auto-generated method stub
            throw new UnsupportedOperationException("Unimplemented method 'addCourse'");
        }
    
        public void printDetail(){
            System.out.println(this.name);
            System.out.println(this.in);
            System.out.println(this.Courses);
    }
    


    
}

