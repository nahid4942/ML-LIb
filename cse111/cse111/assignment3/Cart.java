package cse111.assignment3;

public class Cart 
{
    public int cartN;

    public String[] item;
    public double[] price;

    public int itemC;
    public double discount;

    public Cart() 
    {
        this.item = new String[3];
        this.price = new double[3];

        this.itemC = 0;
        this.discount = 0.0;
    }

    public void create_cart(int c) 
    {
        this.cartN = c;
    }

    public void addItem(String i, double p) 
    {
        if (this.itemC < 3) 
        {
            this.item[this.itemC] = i;
            this.price[this.itemC] = p;
            this.itemC++;
            System.out.println(i + " added to cart " + this.cartN + ".");
            System.out.println("You have " + this.itemC + " item(s) in your cart now.");
        } else {
            System.out.println("You already have 3 items on your cart");
        }
    }

    public void addItem(double price, String itemName) 
    {
        this.addItem(itemName, price);
    }

    public void giveDiscount(double d) {
        this.discount = d;
    }

    public void cartDetails() 
    {
        System.out.println("Your cart(c" + this.cartN + ") : ");

        for (int i = 0; i < this.itemC; i++)
        {
            System.out.println(this.item[i] + " - " + this.price[i]);
        }

        double totalP = 0.0;

        for (double price : this.price)
         {
            totalP += price;
        }
        double discountedP = totalP * (1 - this.discount / 100);

        System.out.println("Discount Applied: " + this.discount + "%");

        System.out.println("Total price: " + discountedP);
    }
}