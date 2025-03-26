package cse111.assignment3;

public class Shelf {
    public int capacity;
    public int numb;

    public Shelf() 
    {
        this.capacity = 0;
        this.numb = 0;
    }

    public void showDetails() 
    {
        System.out.println("Shelf capacity: " + this.capacity);

        System.out.println("Number of books: " + this.numb);
    }

    public void addBooks(int b) 
    {
        if (this.capacity == 0) 
        {

            System.out.println("Zero capacity. Cannot add books.");


        } else if (this.numb + b > this.capacity) 
        {

            System.out.println("Exceeds capacity");

        } else 
        {
            this.numb += b;
            System.out.println(b + " books added to shelf");

        }
    }
}