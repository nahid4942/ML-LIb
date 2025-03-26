package cse111.assignment3;

public class Library 
{

    public int bookCap;
    public String[] books;
    public int total;

    public Library() 
    {
        this.bookCap = 0;
        this.books = new String[0];
        this.total = 0;
    }

    public void setBookCapacity(int c) 
    {
        this.bookCap = c;
        this.books = new String[c];
    }

    public void addBook(String b) 
    {
        if (this.total < this.bookCap)
         {
            this.books[this.total] = b;
            this.total++;
            System.out.println("Book '" + b + "' added to the library");
        } else 
        {
            System.out.println("Exceeds maximum capacity. You can't add more than " + this.bookCap + " books");
        }
    }

    public void printDetail() 
    {
        System.out.println("Maximum Capacity: " + this.bookCap);
        System.out.println("Total Books: " + this.total);
        System.out.println("Book list: ");

        for (int i = 0; i < this.total; i++) 
        {
            System.out.println(this.books[i]);
        }
    }
}