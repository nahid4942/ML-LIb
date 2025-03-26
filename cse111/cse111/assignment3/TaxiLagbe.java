package cse111.assignment3;

public class TaxiLagbe 
{
    public String taxiN;
    public String area;
    public String[] passenger;
    public int totalP;
    public int totalF;

    public TaxiLagbe() 
    {
        this.passenger = new String[4];
        this.totalP = 0;
        this.totalF = 0;
    }

    public void storeInfo(String s, String a) 
    {
        this.taxiN = s;
        this.area = a;
    }

    public void addPassenger(String n, int f) {
        if (this.totalP < 4) 
        {
            this.passenger[this.totalP] = n;
            this.totalP++;
            this.totalF += f;
            System.out.println("Dear " + n + "! Welcome to TaxiLagbe");
        } else 
        {
            System.out.println("Taxi Full! No more passengers can be added");
        }
    }

    public void addPassenger(String n1, int f1, String n2, int f2) 
    {
        this.addPassenger(n1, f1);
        this.addPassenger(n2, f2);
    }

    public void printDetails()
     {
        System.out.println("Taxi number: " + this.taxiN);

        System.out.println("This taxi can cover " + this.area + " area");
        System.out.println("Total Passenger: " + this.totalP);

        System.out.println("Passenger Lists: ");
        
        for (int i = 0; i < this.totalP; i++) 
        {
            System.out.print(this.passenger[i] + " ");
        }

        System.out.println();

        System.out.println("Total collected fare: " + this.totalF + " Taka");
    }
}