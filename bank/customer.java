package bank;
import java.util.Scanner;
public class customer {

    Scanner sc = new Scanner(System.in);

    String name;
    String adress ;
    int  id;
    String phone_num;
    String email;
    String password;
    String username;
    String nid;
    String birth;
    String gender;
    String acc_type;
    String branch;
    int balance;

    public void createacc( String b , int a){
        this.name=b;
        this.id=a;
        this.balance=0;
    }

    public void deposit(int a){
        this.balance+=a;
        System.out.println("Deposited "+a+" taka");

    }

    public void updateinfo(){
        this.name=sc.nextLine();
        this.adress=sc.nextLine();
        this.phone_num=sc.nextLine();
        this.email=sc.nextLine();
        this.password=sc.nextLine();
        this.username=sc.nextLine();
        this.nid=sc.nextLine();
        this.birth=sc.nextLine();
        this.gender=sc.nextLine();
        this.phone_num=sc.nextLine();
        this.acc_type=sc.nextLine();
        this.branch=sc.nextLine();
        this.id=sc.nextInt();

       
        return;
         

    }
    public void showinfo()
    {
        System.out.println(" info updated ");
        System.out.println("Name: "+name);
        System.out.println("Adress: "+adress);
        System.out.println("Phone number: "+phone_num);
        System.out.println("Email: "+email);
        System.out.println("Password: "+password);
        System.out.println("Username: "+username);
        System.out.println("NID: "+nid);
        System.out.println("Birth: "+birth);
        System.out.println("balance: "+balance);
        System.out.println("acc_type: "+acc_type);
        System.out.println("branch: "+branch);
        System.out.println("id: "+id);
    }




}
