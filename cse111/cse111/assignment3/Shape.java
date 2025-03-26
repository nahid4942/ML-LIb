package cse111.assignment3;

public class Shape 
{
    private String shapeN;
    private double area;

    
    public void setParameters(String s, double r) 
    {
        this.shapeN = s;
        this.area = 3.1416 * r * r; 
    }

    
    public void setTriangleParameters(String s, double b, double h) 
    {
        this.shapeN = s;
        this.area = 0.5 * b * h;
    }


    public void setRectangleParameters(String s, double l, double w) 
    {
        this.shapeN = s;
        this.area = l * w; 
    }

    
    public void printDetails() 
    {
        System.out.println("Shape Name: " + this.shapeN);

        System.out.println("Area: " + String.format("%.2f", this.area));
    }
}