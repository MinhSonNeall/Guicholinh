# Build
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["ShopAccBe/ShopAccBe.csproj", "ShopAccBe/"]
COPY ["Infrastructure/Infrastructure.csproj", "Infrastructure/"]
COPY ["Core/Core.csproj", "Core/"]
RUN dotnet restore "ShopAccBe/ShopAccBe.csproj"
COPY . .
WORKDIR "/src/ShopAccBe"
RUN dotnet publish "ShopAccBe.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Runtime
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
EXPOSE 5222
EXPOSE 7009
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "ShopAccBe.dll"]
