
public class TestTeacher{
  public static void main(String [] args){
    Teacher t1 = new Teacher("Matin Saad Abdullah","MSA");
    Teacher t2 = new Teacher("Mumit Khan","MMK");
    Teacher t3 = new Teacher("Sadia Hamid Kazi","SKZ");                         
    course c1 = new course("CSE 110");
    course c2 = new course("CSE 111");
    course c3 = new course("CSE 220"); 
    course c4 = new course("CSE 221");
    course c5 = new course("CSE 230"); 
    course c6 = new course("CSE 310");
    course c7 = new course("CSE 320"); 
    course c8 = new course("CSE 340");
    t1.addCourse(c1);
    t1.addCourse(c2);
    t2.addCourse(c3);
    t2.addCourse(c4);
    t2.addCourse(c5);
    t3.addCourse(c6);
    t3.addCourse(c7); 
    t3.addCourse(c8);
    System.out.println("1========================");
    t1.printDetail();
    System.out.println("2========================");
    t2.printDetail();
    System.out.println("3========================");
    t3.printDetail();
  }
}

