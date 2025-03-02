import java.util.Scanner;


public class p1 {
    public static void main (String[]args){
        car totota = new car();
        totota.price = 10000;
        totota.color = "red";
        totota.year=2020;
        
        discount(totota.price, 1000);
        
    }

    class car {
        String name;
        String color;
        int year;
        int price;

        public void discount(int price,int discount )
        {
            int newprice = price -discount;
            System.out.println("The new price is: "+newprice);
            return newprice;
        }
    }
}